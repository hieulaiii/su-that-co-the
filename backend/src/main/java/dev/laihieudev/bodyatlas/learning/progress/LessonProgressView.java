package dev.laihieudev.bodyatlas.learning.progress;

import java.time.Instant;
import org.jspecify.annotations.Nullable;

/**
 * Một dòng trong trang "Tiến độ của tôi".
 *
 * @param bestScore điểm cao nhất (null nếu chưa làm quiz bài này)
 * @param bestTotal số câu của lần đạt điểm cao nhất (bài có thể đổi số câu giữa các phiên bản)
 */
public record LessonProgressView(
        String slug,
        String question,
        Instant firstReadAt,
        Instant lastReadAt,
        int quizAttempts,
        @Nullable Integer bestScore,
        @Nullable Integer bestTotal) {}
