/**
 * Module TIẾN ĐỘ HỌC: người dùng đã đọc bài nào, làm quiz được bao nhiêu điểm.
 *
 * <p>Phụ thuộc (một chiều, ModularityTest kiểm tra):
 *
 * <ul>
 *   <li>{@code content}: tra bài qua {@link dev.laihieudev.bodyatlas.content.LessonDirectory} và nghe sự kiện
 *       {@link dev.laihieudev.bodyatlas.content.QuizGraded}. Không đọc bảng của content.
 *   <li>{@code identity}: chỉ dùng {@link dev.laihieudev.bodyatlas.identity.AuthenticatedUser} (id người đang gọi).
 * </ul>
 *
 * <p>Không module nào phụ thuộc ngược vào learning, nên package gốc không cần công khai gì. Xem ADR 0008.
 */
@ApplicationModule(displayName = "Tiến độ học")
@NullMarked
package dev.laihieudev.bodyatlas.learning;

import org.jspecify.annotations.NullMarked;
import org.springframework.modulith.ApplicationModule;
