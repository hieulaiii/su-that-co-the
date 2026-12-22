package dev.laihieudev.bodyatlas.identity.auth;

/**
 * Sai email HOẶC sai mật khẩu — cố ý không nói rõ cái nào sai, để kẻ xấu không dò được email nào đã đăng ký.
 */
public class InvalidCredentialsException extends RuntimeException {

    public InvalidCredentialsException() {
        super("Email hoặc mật khẩu không đúng.");
    }
}
