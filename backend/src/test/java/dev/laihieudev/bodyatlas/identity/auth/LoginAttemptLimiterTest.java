package dev.laihieudev.bodyatlas.identity.auth;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import org.junit.jupiter.api.Test;

/** "Tua giờ" bằng Clock giả thay vì chờ 15 phút thật — lý do mọi class dùng thời gian đều nhận Clock qua constructor. */
class LoginAttemptLimiterTest {

    /** Đồng hồ giả: chỉnh được thời gian. */
    static final class MutableClock extends Clock {
        private Instant now = Instant.parse("2026-12-21T08:00:00Z");

        void advance(Duration duration) {
            now = now.plus(duration);
        }

        @Override
        public Instant instant() {
            return now;
        }

        @Override
        public java.time.ZoneId getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(java.time.ZoneId zone) {
            return this;
        }
    }

    private final MutableClock clock = new MutableClock();
    private final LoginAttemptLimiter limiter = new LoginAttemptLimiter(clock);

    private void fail(int times) {
        for (int i = 0; i < times; i++) {
            limiter.recordFailure("a@b.vn");
        }
    }

    @Test
    void chưaĐủ5LầnSai_vẫnChoĐăngNhập() {
        fail(4);
        assertThatCode(() -> limiter.checkAllowed("a@b.vn")).doesNotThrowAnyException();
    }

    @Test
    void đủ5LầnSai_khoáTạmThời_vàBáoThờiGianChờ() {
        fail(5);
        assertThatThrownBy(() -> limiter.checkAllowed("a@b.vn"))
                .isInstanceOf(TooManyLoginAttemptsException.class)
                .hasMessageContaining("15 phút");
    }

    @Test
    void sau15Phút_tựMởKhoá() {
        fail(5);
        clock.advance(Duration.ofMinutes(15));
        assertThatCode(() -> limiter.checkAllowed("a@b.vn")).doesNotThrowAnyException();
    }

    @Test
    void đăngNhậpĐúng_xoáBộĐếm() {
        fail(4);
        limiter.recordSuccess("a@b.vn");
        fail(4);
        assertThatCode(() -> limiter.checkAllowed("a@b.vn")).doesNotThrowAnyException();
    }

    @Test
    void mỗiEmailĐếmRiêng() {
        fail(5);
        assertThatCode(() -> limiter.checkAllowed("khac@b.vn")).doesNotThrowAnyException();
    }
}
