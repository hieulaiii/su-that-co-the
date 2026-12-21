package dev.laihieudev.bodyatlas.identity.auth;

import dev.laihieudev.bodyatlas.identity.user.AppUser;
import dev.laihieudev.bodyatlas.identity.user.AppUserRepository;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.util.Optional;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Nghiệp vụ đăng ký / đăng nhập. Không biết gì về HTTP hay cookie — controller lo phần đó. */
@Service
public class AuthService {

    /** BCrypt chỉ dùng 72 byte đầu của mật khẩu; chữ tiếng Việt có dấu chiếm 2–3 byte mỗi ký tự. */
    static final int BCRYPT_MAX_BYTES = 72;

    private final AppUserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final LoginAttemptLimiter limiter;
    private final Clock clock;

    /**
     * Chuỗi băm của một mật khẩu giả, dùng khi email không tồn tại: vẫn tốn thời gian kiểm tra như thật,
     * để kẻ xấu không đoán được "email này có tài khoản" bằng cách đo thời gian phản hồi.
     */
    private final String dummyHash;

    public AuthService(
            AppUserRepository users, PasswordEncoder passwordEncoder, LoginAttemptLimiter limiter, Clock clock) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.limiter = limiter;
        this.clock = clock;
        this.dummyHash = passwordEncoder.encode("dummy-password-for-timing");
    }

    @Transactional
    public AppUser register(String email, String password, String displayName) {
        if (password.getBytes(StandardCharsets.UTF_8).length > BCRYPT_MAX_BYTES) {
            throw new InvalidPasswordException("Mật khẩu quá dài (tối đa 72 byte; chữ có dấu tính 2–3 byte).");
        }
        String normalized = AppUser.normalizeEmail(email);
        if (users.existsByEmail(normalized)) {
            throw new EmailAlreadyUsedException();
        }
        try {
            // saveAndFlush: chạy INSERT ngay để bắt lỗi trùng email (2 request đăng ký cùng lúc) tại đây
            return users.saveAndFlush(
                    AppUser.register(normalized, passwordEncoder.encode(password), displayName, clock.instant()));
        } catch (DataIntegrityViolationException e) {
            throw new EmailAlreadyUsedException();
        }
    }

    @Transactional(readOnly = true)
    public AppUser authenticate(String email, String password) {
        String normalized = AppUser.normalizeEmail(email);
        limiter.checkAllowed(normalized);

        Optional<AppUser> user = users.findByEmail(normalized);
        boolean matches = passwordEncoder.matches(
                password, user.map(AppUser::passwordHash).orElse(dummyHash));
        if (user.isEmpty() || !matches) {
            limiter.recordFailure(normalized);
            throw new InvalidCredentialsException();
        }
        limiter.recordSuccess(normalized);
        return user.get();
    }

    @Transactional(readOnly = true)
    public Optional<AppUser> findById(long id) {
        return users.findById(id);
    }
}
