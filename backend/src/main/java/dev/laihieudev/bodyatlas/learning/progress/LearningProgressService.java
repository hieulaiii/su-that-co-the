package dev.laihieudev.bodyatlas.learning.progress;

import dev.laihieudev.bodyatlas.content.LessonDirectory;
import dev.laihieudev.bodyatlas.content.LessonDirectory.LessonRef;
import dev.laihieudev.bodyatlas.content.QuizGraded;
import java.time.Clock;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Quy tắc nghiệp vụ của tiến độ học. Không biết gì về HTTP hay sự kiện; chỉ nhận dữ liệu thuần. */
@Service
public class LearningProgressService {

    private final ProgressStore store;
    private final LessonDirectory lessons;
    private final Clock clock;

    LearningProgressService(ProgressStore store, LessonDirectory lessons, Clock clock) {
        this.store = store;
        this.lessons = lessons;
        this.clock = clock;
    }

    /** Người dùng mở một bài. Gọi nhiều lần vẫn an toàn (idempotent). */
    @Transactional
    public void markRead(long userId, String slug) {
        LessonRef lesson = lessons.findPublished(slug).orElseThrow(() -> new UnknownLessonException(slug));
        store.markRead(userId, lesson.id(), clock.instant());
    }

    /** Một lần nộp quiz: làm quiz nghĩa là đã đọc bài, nên ghi cả hai trong cùng một transaction. */
    @Transactional
    public void record(QuizGraded event) {
        store.markRead(event.userId(), event.lessonId(), event.gradedAt());
        store.insertAttempt(event);
    }

    @Transactional(readOnly = true)
    public ProgressOverview overview(long userId) {
        List<ProgressStore.ProgressRow> rows = store.findByUser(userId);
        Map<Long, LessonRef> refs = lessons.findByIds(
                rows.stream().map(ProgressStore.ProgressRow::lessonId).toList());
        // Bài đã bị xoá khỏi danh mục: bỏ qua thay vì làm hỏng cả trang
        List<LessonProgressView> views = rows.stream()
                .filter(row -> refs.containsKey(row.lessonId()))
                .map(row -> {
                    LessonRef ref = refs.get(row.lessonId());
                    return new LessonProgressView(
                            ref.slug(),
                            ref.question(),
                            row.firstReadAt(),
                            row.lastReadAt(),
                            row.attempts(),
                            row.bestScore(),
                            row.bestTotal());
                })
                .toList();
        return new ProgressOverview(views);
    }
}
