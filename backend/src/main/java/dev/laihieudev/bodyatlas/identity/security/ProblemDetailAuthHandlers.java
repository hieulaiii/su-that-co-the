package dev.laihieudev.bodyatlas.identity.security;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.security.web.csrf.CsrfException;

/**
 * Lỗi bảo mật xảy ra TRONG chuỗi filter, trước khi tới controller, nên @RestControllerAdvice không bắt được.
 * Class này trả cùng định dạng ProblemDetail như phần còn lại của API:
 *
 * <ul>
 *   <li>401 — chưa đăng nhập mà gọi endpoint cần đăng nhập
 *   <li>403 — đã đăng nhập nhưng không đủ quyền, hoặc thiếu/sai token CSRF
 * </ul>
 *
 * <p>JSON viết tay vì nội dung cố định (không chứa dữ liệu người dùng) → không cần escape phức tạp.
 */
class ProblemDetailAuthHandlers implements AuthenticationEntryPoint, AccessDeniedHandler {

    @Override
    public void commence(HttpServletRequest request, HttpServletResponse response, AuthenticationException ex)
            throws IOException {
        write(response, HttpStatus.UNAUTHORIZED, "unauthenticated", "Chưa đăng nhập", "Hãy đăng nhập để tiếp tục.");
    }

    @Override
    public void handle(HttpServletRequest request, HttpServletResponse response, AccessDeniedException ex)
            throws IOException {
        if (ex instanceof CsrfException) {
            write(
                    response,
                    HttpStatus.FORBIDDEN,
                    "csrf",
                    "Thiếu mã chống giả mạo (CSRF)",
                    "Hãy tải lại trang rồi thử lại.");
        } else {
            write(
                    response,
                    HttpStatus.FORBIDDEN,
                    "forbidden",
                    "Không đủ quyền",
                    "Tài khoản của bạn không được phép thực hiện thao tác này.");
        }
    }

    private static void write(HttpServletResponse response, HttpStatus status, String type, String title, String detail)
            throws IOException {
        response.setStatus(status.value());
        response.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        response.getWriter().write("""
                {"type":"/problems/%s","title":"%s","status":%d,"detail":"%s"}""".formatted(type, title, status.value(), detail));
    }
}
