package dev.laihieudev.bodyatlas.learning.progress;

import dev.laihieudev.bodyatlas.content.QuizGraded;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import org.jspecify.annotations.Nullable;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

/**
 * Truy cập 2 bảng của module learning bằng SQL viết tay (JdbcClient).
 *
 * <p>Vì sao không dùng JPA ở đây? Hai thao tác chính là "upsert" (thêm hoặc cập nhật trong 1 câu) và
 * truy vấn tổng hợp có LATERAL JOIN. Cả hai đều là thế mạnh của SQL, còn JPA sẽ phải đọc rồi ghi (2 lượt)
 * hoặc viết native query đằng nào cũng là SQL.
 */
@Repository
class ProgressStore {

    private final JdbcClient jdbc;

    ProgressStore(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    /**
     * Upsert: lần đầu → thêm dòng; các lần sau → chỉ dời {@code last_read_at}.
     * {@code ON CONFLICT} làm việc này nguyên tử trong DB: hai tab cùng mở một bài không tạo ra 2 dòng
     * (đọc-kiểm tra-ghi ở Java thì có thể, vì hai request chen nhau giữa bước đọc và bước ghi).
     * {@code GREATEST}: sự kiện đến trễ (thời điểm cũ hơn) không kéo lùi mốc gần nhất.
     */
    void markRead(long userId, long lessonId, Instant at) {
        jdbc.sql("""
                        INSERT INTO lesson_progress (user_id, lesson_id, first_read_at, last_read_at)
                        VALUES (:userId, :lessonId, :at, :at)
                        ON CONFLICT (user_id, lesson_id)
                        DO UPDATE SET last_read_at = GREATEST(lesson_progress.last_read_at, EXCLUDED.last_read_at)
                        """)
                .param("userId", userId)
                .param("lessonId", lessonId)
                .param("at", utc(at))
                .update();
    }

    void insertAttempt(QuizGraded event) {
        jdbc.sql("""
                        INSERT INTO quiz_attempt (user_id, lesson_id, lesson_version_id, score, total, attempted_at)
                        VALUES (:userId, :lessonId, :versionId, :score, :total, :at)
                        """)
                .param("userId", event.userId())
                .param("lessonId", event.lessonId())
                .param("versionId", event.lessonVersionId())
                .param("score", event.score())
                .param("total", event.total())
                .param("at", utc(event.gradedAt()))
                .update();
    }

    /**
     * Mỗi bài đã đọc kèm số lần làm quiz và lần làm tốt nhất.
     *
     * <p>LATERAL = "với MỖI dòng tiến độ, chạy truy vấn con này". Lần tốt nhất xếp theo TỈ LỆ đúng
     * (score/total) chứ không theo số câu đúng, vì các phiên bản bài có thể có số câu khác nhau.
     * Index (user_id, lesson_id) của quiz_attempt giúp mỗi truy vấn con chỉ đọc vài dòng.
     */
    List<ProgressRow> findByUser(long userId) {
        return jdbc.sql("""
                        SELECT p.lesson_id, p.first_read_at, p.last_read_at,
                               COALESCE(a.attempts, 0) AS attempts, b.score AS best_score, b.total AS best_total
                        FROM lesson_progress p
                        LEFT JOIN LATERAL (
                            SELECT count(*) AS attempts FROM quiz_attempt q
                            WHERE q.user_id = p.user_id AND q.lesson_id = p.lesson_id
                        ) a ON true
                        LEFT JOIN LATERAL (
                            SELECT q.score, q.total FROM quiz_attempt q
                            WHERE q.user_id = p.user_id AND q.lesson_id = p.lesson_id
                            ORDER BY q.score::numeric / q.total DESC, q.attempted_at DESC
                            LIMIT 1
                        ) b ON true
                        WHERE p.user_id = :userId
                        ORDER BY p.last_read_at DESC
                        """)
                .param("userId", userId)
                .query((rs, row) -> new ProgressRow(
                        rs.getLong("lesson_id"),
                        rs.getObject("first_read_at", OffsetDateTime.class).toInstant(),
                        rs.getObject("last_read_at", OffsetDateTime.class).toInstant(),
                        rs.getInt("attempts"),
                        rs.getObject("best_score", Integer.class),
                        rs.getObject("best_total", Integer.class)))
                .list();
    }

    /** Driver PostgreSQL nhận OffsetDateTime cho timestamptz (Instant thì không). */
    private static OffsetDateTime utc(Instant instant) {
        return instant.atOffset(ZoneOffset.UTC);
    }

    record ProgressRow(
            long lessonId,
            Instant firstReadAt,
            Instant lastReadAt,
            int attempts,
            @Nullable Integer bestScore,
            @Nullable Integer bestTotal) {}
}
