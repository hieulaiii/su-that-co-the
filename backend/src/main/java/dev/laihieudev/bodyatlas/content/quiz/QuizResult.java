package dev.laihieudev.bodyatlas.content.quiz;

import java.util.List;
import org.jspecify.annotations.Nullable;

/** Kết quả chấm: điểm tổng và, cho từng câu, đáp án đúng + giải thích (chỉ lộ ra SAU khi nộp). */
public record QuizResult(int score, int total, List<QuestionResult> results) {

    public QuizResult {
        results = List.copyOf(results);
    }

    /** @param chosenIndex lựa chọn của người đọc; {@code null} nếu bỏ trống câu này */
    public record QuestionResult(
            long questionId, @Nullable Integer chosenIndex, int correctIndex, boolean correct, String explanation) {}
}
