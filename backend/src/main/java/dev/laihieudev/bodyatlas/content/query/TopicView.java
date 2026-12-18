package dev.laihieudev.bodyatlas.content.query;

/** Một hệ cơ quan trong danh mục, kèm số câu hỏi (cả đã có bài lẫn đang soạn). */
public record TopicView(String slug, String name, int questionCount) {}
