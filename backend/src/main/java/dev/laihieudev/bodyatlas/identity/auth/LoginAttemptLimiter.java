package dev.laihieudev.bodyatlas.identity.auth;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Component;

/**
 * Chống dò mật khẩu (brute force): tối đa {@value #MAX_FAILURES} lần sai trong {@link #WINDOW} cho mỗi email.
 *
 * <p>Thuật toán "cửa sổ trượt": lưu thời điểm các lần sai gần đây, bỏ các mốc đã quá 15 phút, đếm phần còn lại.
 *
 * <p>Giới hạn đã biết (ghi rõ để quyết định sau): lưu trong RAM → mất khi server khởi động lại và chỉ đúng khi
 * chạy 1 instance. Khi scale nhiều instance cần chuyển sang Redis (SPEC "Sau này").
 * Đếm theo email chứ không theo IP vì sau Cloudflare và Render, IP thật của người dùng không đáng tin.
 */
@Component
public class LoginAttemptLimiter {

    static final int MAX_FAILURES = 5;
    static final Duration WINDOW = Duration.ofMinutes(15);

    private final Map<String, Deque<Instant>> failures = new ConcurrentHashMap<>();
    private final Clock clock;

    public LoginAttemptLimiter(Clock clock) {
        this.clock = clock;
    }

    /** Ném lỗi nếu email này đang bị khoá tạm thời. */
    public void checkAllowed(String email) {
        Deque<Instant> recent = failures.get(email);
        if (recent == null) {
            return;
        }
        synchronized (recent) {
            Instant now = clock.instant();
            prune(recent, now);
            if (recent.size() >= MAX_FAILURES) {
                Instant unlockAt = recent.peekFirst().plus(WINDOW);
                // Làm tròn LÊN tới giây (999 ms → 1 s), nhưng không cộng thêm khi đã tròn:
                // "+ 1" cũ biến 900 s thành 901 s → hiển thị "16 phút" (LoginAttemptLimiterTest phát hiện).
                long millis = Duration.between(now, unlockAt).toMillis();
                throw new TooManyLoginAttemptsException(Math.max(1, Math.ceilDiv(millis, 1000)));
            }
        }
    }

    public void recordFailure(String email) {
        Deque<Instant> recent = failures.computeIfAbsent(email, k -> new ArrayDeque<>());
        synchronized (recent) {
            prune(recent, clock.instant());
            recent.addLast(clock.instant());
        }
    }

    public void recordSuccess(String email) {
        failures.remove(email);
    }

    private void prune(Deque<Instant> recent, Instant now) {
        while (!recent.isEmpty() && !recent.peekFirst().plus(WINDOW).isAfter(now)) {
            recent.pollFirst();
        }
    }
}
