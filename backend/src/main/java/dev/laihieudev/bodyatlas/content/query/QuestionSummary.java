package dev.laihieudev.bodyatlas.content.query;

import java.util.List;
import org.jspecify.annotations.Nullable;

/** Một dòng trong danh sách câu hỏi. {@code teaser} chỉ có khi bài đã xuất bản. */
public record QuestionSummary(
        String slug,
        String question,
        String system,
        List<String> contexts,
        @Nullable String teaser,
        QuestionStatus status) {}
