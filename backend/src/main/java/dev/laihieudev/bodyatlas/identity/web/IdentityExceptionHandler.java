package dev.laihieudev.bodyatlas.identity.web;

import dev.laihieudev.bodyatlas.identity.auth.EmailAlreadyUsedException;
import dev.laihieudev.bodyatlas.identity.auth.InvalidCredentialsException;
import dev.laihieudev.bodyatlas.identity.auth.InvalidPasswordException;
import dev.laihieudev.bodyatlas.identity.auth.TooManyLoginAttemptsException;
import java.net.URI;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/** Exception nghiệp vụ của module tài khoản → ProblemDetail (cùng cách làm với ContentExceptionHandler). */
@RestControllerAdvice(assignableTypes = {AuthController.class, MeController.class})
class IdentityExceptionHandler {

    @ExceptionHandler
    ProblemDetail invalidCredentials(InvalidCredentialsException ex) {
        return problem(HttpStatus.UNAUTHORIZED, "invalid-credentials", "Đăng nhập không thành công", ex.getMessage());
    }

    @ExceptionHandler
    ProblemDetail emailUsed(EmailAlreadyUsedException ex) {
        return problem(HttpStatus.CONFLICT, "email-already-used", "Email đã được dùng", ex.getMessage());
    }

    @ExceptionHandler
    ProblemDetail invalidPassword(InvalidPasswordException ex) {
        return problem(HttpStatus.BAD_REQUEST, "invalid-password", "Mật khẩu không hợp lệ", ex.getMessage());
    }

    @ExceptionHandler
    ResponseEntity<ProblemDetail> tooManyAttempts(TooManyLoginAttemptsException ex) {
        return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                .header(HttpHeaders.RETRY_AFTER, Long.toString(ex.retryAfterSeconds()))
                .body(problem(
                        HttpStatus.TOO_MANY_REQUESTS,
                        "too-many-login-attempts",
                        "Tạm khoá đăng nhập",
                        ex.getMessage()));
    }

    private static ProblemDetail problem(HttpStatus status, String type, String title, String detail) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(status, detail);
        problem.setType(URI.create("/problems/" + type));
        problem.setTitle(title);
        return problem;
    }
}
