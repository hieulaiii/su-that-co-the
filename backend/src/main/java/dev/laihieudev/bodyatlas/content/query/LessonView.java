package dev.laihieudev.bodyatlas.content.query;

import com.fasterxml.jackson.annotation.JsonRawValue;
import java.time.OffsetDateTime;
import java.util.List;
import org.jspecify.annotations.Nullable;

/**
 * Bài học công khai = phiên bản đang xuất bản của một câu hỏi.
 *
 * <p>{@code sections} và {@code interactive} được lưu dạng jsonb; backend không cần hiểu cấu trúc bên trong
 * (frontend mới là nơi diễn giải) nên chuyển nguyên văn bằng {@code @JsonRawValue} — không tốn công
 * parse JSON → object Java → JSON.
 *
 * @param versionId  phiên bản đang xem; gửi kèm khi nộp quiz để phát hiện bài vừa được cập nhật
 */
public record LessonView(
        long versionId,
        String slug,
        String question,
        String system,
        String shortAnswer,
        @JsonRawValue String sections,
        @JsonRawValue @Nullable String interactive,
        List<SourceView> sources,
        List<QuizQuestionView> quiz,
        OffsetDateTime publishedAt) {}
