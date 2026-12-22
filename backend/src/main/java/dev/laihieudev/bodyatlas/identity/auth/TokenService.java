package dev.laihieudev.bodyatlas.identity.auth;

import com.nimbusds.jose.jwk.source.ImmutableSecret;
import dev.laihieudev.bodyatlas.identity.AuthenticatedUser;
import dev.laihieudev.bodyatlas.identity.user.AppUser;
import dev.laihieudev.bodyatlas.identity.user.Role;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.core.env.Environment;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.jwt.JwtIssuerValidator;
import org.springframework.security.oauth2.jwt.JwtTimestampValidator;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.stereotype.Service;

/**
 * Phát hành và kiểm tra JWT.
 *
 * <p>JWT = 3 phần base64 nối bằng dấu chấm: header.payload.chữ_ký. Payload ở đây:
 * {@code {"iss":"bodyatlas","sub":"42","roles":["USER"],"iat":...,"exp":...}}.
 * Ai cũng ĐỌC được payload (không mã hoá), nhưng không ai SỬA được nếu không có khoá bí mật —
 * sửa một ký tự là chữ ký sai. Vì vậy không bao giờ để thông tin nhạy cảm trong JWT.
 *
 * <p>Thư viện Nimbus (qua Spring Security) lo phần mật mã; ta không tự viết thuật toán ký.
 */
@Service
public class TokenService {

    static final String ISSUER = "bodyatlas";
    private static final String DEV_SECRET_PREFIX = "dev-only";

    private final JwtEncoder encoder;
    private final JwtDecoder decoder;
    private final AuthProperties properties;
    private final Clock clock;

    public TokenService(AuthProperties properties, Clock clock, Environment environment) {
        byte[] secret = properties.jwtSecret().getBytes(StandardCharsets.UTF_8);
        if (secret.length < 32) {
            throw new IllegalStateException("app.auth.jwt-secret phải dài tối thiểu 32 byte");
        }
        // Render tự đặt biến RENDER=true. Lỡ quên cấu hình JWT_SECRET trên production → dừng ngay, không chạy với khoá
        // mặc định.
        if (environment.getProperty("RENDER") != null && properties.jwtSecret().startsWith(DEV_SECRET_PREFIX)) {
            throw new IllegalStateException("Chưa đặt biến môi trường JWT_SECRET trên Render");
        }
        SecretKey key = new SecretKeySpec(secret, "HmacSHA256");
        this.encoder = new NimbusJwtEncoder(new ImmutableSecret<>(key));
        NimbusJwtDecoder nimbus = NimbusJwtDecoder.withSecretKey(key)
                .macAlgorithm(MacAlgorithm.HS256)
                .build();
        // Mặc định decoder kiểm hạn dùng theo đồng hồ HỆ THỐNG, bỏ qua Clock ta truyền vào → test "tua giờ" không có
        // tác dụng
        // (TokenServiceTest.tokenHếtHạn phát hiện). Tự lắp validator dùng chung Clock với lúc phát token.
        // Độ lệch 0: chính server này vừa phát vừa kiểm, không có hai đồng hồ lệch nhau.
        JwtTimestampValidator timestamps = new JwtTimestampValidator(Duration.ZERO);
        timestamps.setClock(clock);
        nimbus.setJwtValidator(new DelegatingOAuth2TokenValidator<>(timestamps, new JwtIssuerValidator(ISSUER)));
        this.decoder = nimbus;
        this.properties = properties;
        this.clock = clock;
    }

    public String issue(AppUser user) {
        Instant now = clock.instant();
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer(ISSUER)
                .subject(Long.toString(user.id()))
                .issuedAt(now)
                .expiresAt(now.plus(properties.tokenTtl()))
                .claim("roles", user.roles().stream().map(Role::name).sorted().toList())
                .build();
        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
        return encoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
    }

    /** Kiểm chữ ký + hạn dùng + issuer. Token sai/hết hạn/bị sửa → Optional.empty(), không ném lỗi. */
    public Optional<AuthenticatedUser> verify(String token) {
        try {
            Jwt jwt = decoder.decode(token);
            List<String> roles = jwt.getClaimAsStringList("roles");
            Set<String> roleSet = roles == null ? Set.of() : roles.stream().collect(Collectors.toUnmodifiableSet());
            return Optional.of(new AuthenticatedUser(Long.parseLong(jwt.getSubject()), roleSet));
        } catch (JwtException | NumberFormatException e) {
            return Optional.empty();
        }
    }
}
