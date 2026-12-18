package dev.laihieudev.bodyatlas.content.quiz;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.util.List;

/**
 * Bài nộp quiz. Bean Validation chặn dữ liệu sai hình dạng ngay khi vào controller (trả 400 tự động);
 * quy tắc cần dữ liệu DB (câu hỏi có thuộc bài này không...) do {@link QuizGrader} kiểm tra.
 *
 * @param versionId phiên bản bài học người đọc đang xem
 */
public record QuizSubmission(
        @NotNull Long versionId, @NotEmpty @Size(max = 50) List<@Valid @NotNull Answer> answers) {

    public record Answer(
            @NotNull Long questionId,
            @NotNull @PositiveOrZero Integer optionIndex) {}
}
