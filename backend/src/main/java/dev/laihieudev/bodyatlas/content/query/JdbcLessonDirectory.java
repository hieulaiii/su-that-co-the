package dev.laihieudev.bodyatlas.content.query;

import dev.laihieudev.bodyatlas.content.LessonDirectory;
import java.util.Collection;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

/** Cài đặt {@link LessonDirectory}: nằm trong package nội bộ, module khác chỉ thấy interface. */
@Component
class JdbcLessonDirectory implements LessonDirectory {

    private final JdbcClient jdbc;

    JdbcLessonDirectory(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public Optional<LessonRef> findPublished(String slug) {
        return jdbc.sql("""
                        SELECT id, slug, question FROM lesson
                        WHERE slug = :slug AND current_published_version_id IS NOT NULL
                        """)
                .param("slug", slug)
                .query((rs, row) -> new LessonRef(rs.getLong("id"), rs.getString("slug"), rs.getString("question")))
                .optional();
    }

    @Override
    public Map<Long, LessonRef> findByIds(Collection<Long> ids) {
        if (ids.isEmpty()) {
            return Map.of(); // "IN ()" là SQL sai cú pháp
        }
        // JdbcClient tự mở rộng :ids thành (?, ?, ?) theo số phần tử
        return jdbc
                .sql("SELECT id, slug, question FROM lesson WHERE id IN (:ids)")
                .param("ids", ids)
                .query((rs, row) -> new LessonRef(rs.getLong("id"), rs.getString("slug"), rs.getString("question")))
                .list()
                .stream()
                .collect(Collectors.toMap(LessonRef::id, Function.identity()));
    }
}
