package dev.laihieudev.bodyatlas.content.web;

import dev.laihieudev.bodyatlas.content.query.LessonNotFoundException;
import dev.laihieudev.bodyatlas.content.quiz.InvalidQuizSubmissionException;
import java.net.URI;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * Dịch exception nghiệp vụ của module nội dung thành phản hồi HTTP chuẩn RFC 9457 (ProblemDetail):
 *
 * <pre>
 * HTTP/1.1 404
 * Content-Type: application/problem+json
 * {"type":"/problems/lesson-not-found","title":"Không tìm thấy bài học","status":404,
 *  "detail":"...","instance":"/api/questions/abc","slug":"abc"}
 * </pre>
 *
 * <p>{@code type} là định danh ổn định để frontend phân biệt loại lỗi (không phải dò theo câu chữ).
 * Lỗi validation (400) và lỗi hệ thống (500) do Spring tự trả ProblemDetail
 * ({@code spring.mvc.problemdetails.enabled=true}).
 */
@RestControllerAdvice(assignableTypes = ContentController.class)
class ContentExceptionHandler {

    @ExceptionHandler
    ProblemDetail lessonNotFound(LessonNotFoundException ex) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(
                HttpStatus.NOT_FOUND, "Câu hỏi này chưa có bài trả lời, hoặc đường dẫn không đúng.");
        problem.setType(URI.create("/problems/lesson-not-found"));
        problem.setTitle("Không tìm thấy bài học");
        problem.setProperty("slug", ex.slug());
        return problem;
    }

    @ExceptionHandler
    ProblemDetail invalidQuiz(InvalidQuizSubmissionException ex) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, ex.getMessage());
        problem.setType(URI.create("/problems/invalid-quiz-submission"));
        problem.setTitle("Bài nộp quiz không hợp lệ");
        return problem;
    }
}
