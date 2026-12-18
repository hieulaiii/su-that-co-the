package dev.laihieudev.bodyatlas.content.query;

import org.jspecify.annotations.Nullable;

/** Bộ lọc danh sách câu hỏi; {@code null} = không lọc theo trục đó. */
public record QuestionFilter(
        @Nullable String system, @Nullable String context) {}
