/**
 * Module NỘI DUNG: hệ cơ quan, tình huống đời sống, câu hỏi "Vì sao…?", phiên bản bài học, nguồn, quiz.
 *
 * <p>Cấu trúc bên trong (mọi package con đều là nội bộ — module khác không được import):
 *
 * <ul>
 *   <li>{@code query} — read model: SQL viết tay bằng {@link org.springframework.jdbc.core.simple.JdbcClient},
 *       trả thẳng record DTO cho API công khai.
 *   <li>{@code quiz} — chấm điểm quiz phía server (logic thuần + service).
 *   <li>{@code web} — controller REST và ánh xạ lỗi sang ProblemDetail.
 * </ul>
 *
 * <p>M4 sẽ thêm write model (JPA entity + quy trình soạn/duyệt) trong cùng module. Xem ADR 0006.
 */
@ApplicationModule(displayName = "Nội dung")
@NullMarked
package dev.laihieudev.bodyatlas.content;

import org.jspecify.annotations.NullMarked;
import org.springframework.modulith.ApplicationModule;
