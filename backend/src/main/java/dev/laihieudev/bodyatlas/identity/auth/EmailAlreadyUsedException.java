package dev.laihieudev.bodyatlas.identity.auth;

/** Đăng ký bằng email đã có tài khoản → HTTP 409 Conflict. */
public class EmailAlreadyUsedException extends RuntimeException {

    public EmailAlreadyUsedException() {
        super("Email này đã được dùng để đăng ký. Hãy đăng nhập hoặc dùng email khác.");
    }
}
