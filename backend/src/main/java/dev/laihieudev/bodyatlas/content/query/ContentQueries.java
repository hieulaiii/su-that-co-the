package dev.laihieudev.bodyatlas.content.query;

import dev.laihieudev.bodyatlas.shared.PageResponse;
import java.sql.Array;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import org.jspecify.annotations.Nullable;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Read model của nội dung công khai: SQL viết tay, trả thẳng record DTO.
 *
 * <p>Vì sao không dùng JPA entity ở đây?
 *
 * <ul>
 *   <li>Đường đọc chỉ cần "lấy dữ liệu để hiển thị": không sửa, không cần entity được quản lý (dirty checking,
 *       lazy loading). SQL tường minh → thấy rõ mình truy vấn gì, không có N+1 bất ngờ.
 *   <li>Danh sách câu hỏi cần JOIN 4 bảng + gom mảng tình huống bằng {@code array_agg}: viết bằng SQL gọn
 *       hơn nhiều so với JPQL/Criteria.
 *   <li>Đường ghi (soạn/duyệt bài, M4) có quy tắc nghiệp vụ và optimistic locking → lúc đó mới dùng JPA.
 *       Tách đọc/ghi như vậy là tư tưởng CQRS ở mức nhẹ. Xem ADR 0006.
 * </ul>
 *
 * <p>Mọi tham số đi qua {@code :tên} (named parameter) → driver gửi riêng giá trị, không ghép chuỗi SQL
 * → không có SQL injection.
 */
@Service
@Transactional(readOnly = true)
public class ContentQueries {

    private final JdbcClient jdbc;

    public ContentQueries(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public CatalogView catalog() {
        List<TopicView> systems = jdbc.sql("""
                        SELECT t.slug, t.name, COUNT(l.id) AS question_count
                        FROM topic t
                        LEFT JOIN lesson l ON l.topic_id = t.id
                        GROUP BY t.id
                        ORDER BY t.display_order, t.id
                        """)
                .query((rs, row) ->
                        new TopicView(rs.getString("slug"), rs.getString("name"), rs.getInt("question_count")))
                .list();

        List<LifeContextView> contexts = jdbc.sql("SELECT slug, name FROM life_context ORDER BY display_order, id")
                .query((rs, row) -> new LifeContextView(rs.getString("slug"), rs.getString("name")))
                .list();

        return new CatalogView(systems, contexts);
    }

    /**
     * Danh sách câu hỏi có lọc + phân trang. Bài đã xuất bản xếp trước.
     *
     * <p>{@code CAST(:system AS text) IS NULL OR ...}: một câu SQL phục vụ cả trường hợp có và không có bộ lọc.
     * Cần CAST vì khi tham số là NULL, Postgres không tự đoán được kiểu dữ liệu.
     */
    public PageResponse<QuestionSummary> questions(QuestionFilter filter, int page, int size) {
        String where = """
                WHERE (CAST(:system AS text) IS NULL OR t.slug = :system)
                  AND (CAST(:context AS text) IS NULL OR EXISTS (
                        SELECT 1 FROM lesson_context lc2
                        JOIN life_context c2 ON c2.id = lc2.context_id
                        WHERE lc2.lesson_id = l.id AND c2.slug = :context))
                """;

        long total = jdbc.sql("SELECT COUNT(*) FROM lesson l JOIN topic t ON t.id = l.topic_id " + where)
                .param("system", filter.system())
                .param("context", filter.context())
                .query(Long.class)
                .single();

        List<QuestionSummary> items = jdbc.sql("""
                        SELECT l.slug, l.question, t.slug AS system, v.teaser,
                               (l.current_published_version_id IS NOT NULL) AS published,
                               COALESCE(array_agg(c.slug ORDER BY c.display_order)
                                        FILTER (WHERE c.id IS NOT NULL), '{}') AS contexts
                        FROM lesson l
                        JOIN topic t ON t.id = l.topic_id
                        LEFT JOIN lesson_version v ON v.id = l.current_published_version_id
                        LEFT JOIN lesson_context lc ON lc.lesson_id = l.id
                        LEFT JOIN life_context c ON c.id = lc.context_id
                        """ + where + """
                        GROUP BY l.id, t.slug, v.teaser
                        ORDER BY published DESC, l.display_order, l.id
                        LIMIT :limit OFFSET :offset
                        """)
                .param("system", filter.system())
                .param("context", filter.context())
                .param("limit", size)
                .param("offset", (long) page * size)
                .query((rs, row) -> new QuestionSummary(
                        rs.getString("slug"),
                        rs.getString("question"),
                        rs.getString("system"),
                        stringList(rs.getArray("contexts")),
                        rs.getString("teaser"),
                        rs.getBoolean("published") ? QuestionStatus.PUBLISHED : QuestionStatus.PLANNED))
                .list();

        return PageResponse.of(items, page, size, total);
    }

    /**
     * Bài học công khai theo slug: 3 truy vấn (bài, nguồn, quiz) trong cùng một transaction chỉ-đọc.
     * Gộp thành 1 câu JOIN sẽ nhân bản dòng (6 nguồn × 3 câu quiz = 18 dòng) — 3 câu nhỏ rõ ràng hơn.
     */
    public LessonView publishedLesson(String slug) {
        LessonHeader header = jdbc.sql("""
                        SELECT v.id AS version_id, l.slug, l.question, t.slug AS system, v.short_answer,
                               v.body_json::text AS sections, v.interactive_config_json::text AS interactive,
                               v.published_at
                        FROM lesson l
                        JOIN topic t ON t.id = l.topic_id
                        JOIN lesson_version v ON v.id = l.current_published_version_id
                        WHERE l.slug = :slug
                        """)
                .param("slug", slug)
                .query(ContentQueries::mapHeader)
                .optional()
                .orElseThrow(() -> new LessonNotFoundException(slug));

        List<SourceView> sources = jdbc.sql("""
                        SELECT title, publisher, url FROM source
                        WHERE lesson_version_id = :versionId ORDER BY position
                        """)
                .param("versionId", header.versionId())
                .query((rs, row) ->
                        new SourceView(rs.getString("title"), rs.getString("publisher"), rs.getString("url")))
                .list();

        List<QuizQuestionView> quiz = jdbc.sql("""
                        SELECT id, text, options_json::text AS options FROM quiz_question
                        WHERE lesson_version_id = :versionId ORDER BY position
                        """)
                .param("versionId", header.versionId())
                .query((rs, row) ->
                        new QuizQuestionView(rs.getLong("id"), rs.getString("text"), rs.getString("options")))
                .list();

        return new LessonView(
                header.versionId(),
                header.slug(),
                header.question(),
                header.system(),
                header.shortAnswer(),
                header.sections(),
                header.interactive(),
                sources,
                quiz,
                header.publishedAt());
    }

    /** Đáp án quiz của phiên bản đang xuất bản — chỉ dùng nội bộ để chấm điểm, không bao giờ trả ra API đọc. */
    public Optional<QuizAnswerKey> publishedQuizKey(String slug) {
        List<KeyRow> rows = jdbc.sql("""
                        SELECT q.id, q.correct_index, q.explanation, jsonb_array_length(q.options_json) AS option_count,
                               l.current_published_version_id AS version_id
                        FROM lesson l
                        JOIN quiz_question q ON q.lesson_version_id = l.current_published_version_id
                        WHERE l.slug = :slug
                        ORDER BY q.position
                        """)
                .param("slug", slug)
                .query((rs, row) -> new KeyRow(
                        rs.getLong("version_id"),
                        new QuizAnswerKey.Entry(
                                rs.getLong("id"),
                                rs.getInt("option_count"),
                                rs.getInt("correct_index"),
                                rs.getString("explanation"))))
                .list();
        if (rows.isEmpty()) {
            return Optional.empty();
        }
        return Optional.of(new QuizAnswerKey(
                rows.getFirst().versionId(), rows.stream().map(KeyRow::entry).toList()));
    }

    private record KeyRow(long versionId, QuizAnswerKey.Entry entry) {}

    private record LessonHeader(
            long versionId,
            String slug,
            String question,
            String system,
            String shortAnswer,
            String sections,
            @Nullable String interactive,
            OffsetDateTime publishedAt) {}

    private static LessonHeader mapHeader(ResultSet rs, int row) throws SQLException {
        return new LessonHeader(
                rs.getLong("version_id"),
                rs.getString("slug"),
                rs.getString("question"),
                rs.getString("system"),
                rs.getString("short_answer"),
                rs.getString("sections"),
                rs.getString("interactive"),
                rs.getObject("published_at", OffsetDateTime.class));
    }

    private static List<String> stringList(Array array) throws SQLException {
        return List.of((String[]) array.getArray());
    }
}
