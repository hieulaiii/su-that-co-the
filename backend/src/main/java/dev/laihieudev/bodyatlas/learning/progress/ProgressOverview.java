package dev.laihieudev.bodyatlas.learning.progress;

import java.util.List;

/** GET /api/me/progress — bài đọc gần nhất lên đầu. */
public record ProgressOverview(List<LessonProgressView> lessons) {}
