package dev.laihieudev.bodyatlas.identity.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import dev.laihieudev.bodyatlas.identity.user.AppUser;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import org.junit.jupiter.api.Test;
import org.springframework.mock.env.MockEnvironment;
import org.springframework.test.util.ReflectionTestUtils;

/** Unit test thuần cho JWT: không Spring context, không DB. */
class TokenServiceTest {

    /**
     * Khoá giả cho test, ghép bằng repeat() thay vì viết thành một chuỗi dài ngẫu nhiên:
     * chuỗi dạng "secret = <ký tự lộn xộn>" bị gitleaks báo là lộ secret (dù chỉ là dữ liệu test).
     */
    private static final String SECRET = "test-key-".repeat(5);

    private static final Instant NOW = Instant.parse("2026-12-21T08:00:00Z");

    private final AuthProperties properties = new AuthProperties(SECRET, Duration.ofDays(7), true);

    private TokenService service(Instant at) {
        return new TokenService(properties, Clock.fixed(at, ZoneOffset.UTC), new MockEnvironment());
    }

    private static AppUser user(long id) {
        AppUser user = AppUser.register("An@B.vn", "{bcrypt}x", "An", NOW);
        ReflectionTestUtils.setField(user, "id", id); // giả lập user đã được lưu DB
        return user;
    }

    @Test
    void tokenHợpLệ_đọcLạiĐượcIdVàVaiTrò() {
        String token = service(NOW).issue(user(42));

        var verified = service(NOW).verify(token);

        assertThat(verified).isPresent();
        assertThat(verified.get().id()).isEqualTo(42);
        assertThat(verified.get().roles()).containsExactly("USER");
    }

    @Test
    void tokenBịSửa_bịTừChối() {
        String token = service(NOW).issue(user(42));
        String tampered = token.substring(0, token.length() - 2) + (token.endsWith("A") ? "BB" : "AA");

        assertThat(service(NOW).verify(tampered)).isEmpty();
    }

    @Test
    void tokenHếtHạn_bịTừChối() {
        String token = service(NOW).issue(user(42));

        assertThat(service(NOW.plus(Duration.ofDays(8))).verify(token)).isEmpty();
    }

    @Test
    void tokenKýBằngKhoáKhác_bịTừChối() {
        var other = new TokenService(
                new AuthProperties("other-key-".repeat(5), Duration.ofDays(7), true),
                Clock.fixed(NOW, ZoneOffset.UTC),
                new MockEnvironment());

        assertThat(service(NOW).verify(other.issue(user(42)))).isEmpty();
    }

    @Test
    void trênRender_màVẫnDùngKhoáMặcĐịnh_thìKhôngChoKhởiĐộng() {
        var devProperties =
                new AuthProperties("dev-only-secret-do-not-use-in-production-0123456789", Duration.ofDays(7), true);
        var renderEnv = new MockEnvironment().withProperty("RENDER", "true");

        assertThatThrownBy(() -> new TokenService(devProperties, Clock.systemUTC(), renderEnv))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("JWT_SECRET");
    }

    @Test
    void khoáQuáNgắn_khôngChoKhởiĐộng() {
        assertThatThrownBy(() -> new TokenService(
                        new AuthProperties("ngan", Duration.ofDays(7), true), Clock.systemUTC(), new MockEnvironment()))
                .isInstanceOf(IllegalStateException.class);
    }
}
