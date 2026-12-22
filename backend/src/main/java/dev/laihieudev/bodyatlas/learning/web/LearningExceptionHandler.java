package dev.laihieudev.bodyatlas.learning.web;

import dev.laihieudev.bodyatlas.learning.progress.UnknownLessonException;
import java.net.URI;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice(assignableTypes = ProgressController.class)
class LearningExceptionHandler {

    @ExceptionHandler
    ProblemDetail unknownLesson(UnknownLessonException ex) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, ex.getMessage());
        problem.setType(URI.create("/problems/lesson-not-found"));
        problem.setTitle("Không tìm thấy bài học");
        return problem;
    }
}
