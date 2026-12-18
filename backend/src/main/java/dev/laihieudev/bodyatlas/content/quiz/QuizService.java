package dev.laihieudev.bodyatlas.content.quiz;

import dev.laihieudev.bodyatlas.content.query.ContentQueries;
import dev.laihieudev.bodyatlas.content.query.LessonNotFoundException;
import org.springframework.stereotype.Service;

/**
 * Điều phối: lấy đáp án từ DB → giao cho {@link QuizGrader} chấm.
 * M3 (có đăng nhập) sẽ thêm bước lưu {@code quiz_attempt} và cập nhật tiến độ học tại đây.
 */
@Service
public class QuizService {

    private final ContentQueries queries;

    public QuizService(ContentQueries queries) {
        this.queries = queries;
    }

    public QuizResult check(String slug, QuizSubmission submission) {
        var key = queries.publishedQuizKey(slug).orElseThrow(() -> new LessonNotFoundException(slug));
        return QuizGrader.grade(key, submission);
    }
}
