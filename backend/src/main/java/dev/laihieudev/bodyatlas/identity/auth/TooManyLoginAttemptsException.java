package dev.laihieudev.bodyatlas.identity.auth;

/** Đăng nhập sai quá nhiều lần → HTTP 429 kèm header Retry-After. */
public class TooManyLoginAttemptsException extends RuntimeException {

    private final long retryAfterSeconds;

    public TooManyLoginAttemptsException(long retryAfterSeconds) {
        super("Đăng nhập sai quá nhiều lần. Thử lại sau " + Math.ceilDiv(retryAfterSeconds, 60) + " phút.");
        this.retryAfterSeconds = retryAfterSeconds;
    }

    public long retryAfterSeconds() {
        return retryAfterSeconds;
    }
}
