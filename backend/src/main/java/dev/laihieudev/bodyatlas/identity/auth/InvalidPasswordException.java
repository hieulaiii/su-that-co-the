package dev.laihieudev.bodyatlas.identity.auth;

/** Mật khẩu vi phạm quy tắc mà Bean Validation không kiểm được (ví dụ giới hạn 72 byte của BCrypt). */
public class InvalidPasswordException extends RuntimeException {

    public InvalidPasswordException(String message) {
        super(message);
    }
}
