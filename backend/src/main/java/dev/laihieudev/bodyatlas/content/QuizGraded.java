package dev.laihieudev.bodyatlas.content;

import java.time.Instant;

/**
 * Sự kiện: một người dùng ĐÃ ĐĂNG NHẬP vừa được chấm một bài quiz.
 *
 * <p>Đây là API công khai của module content (nằm ở package gốc). Content chỉ "thông báo" việc đã xảy ra,
 * không biết ai sẽ nghe hay họ làm gì. Module learning nghe để lưu lịch sử và tiến độ. Sau này module khác
 * (ví dụ thống kê, huy hiệu) có thể nghe thêm mà content không phải sửa một dòng nào.
 */
public record QuizGraded(long userId, long lessonId, long lessonVersionId, int score, int total, Instant gradedAt) {}
