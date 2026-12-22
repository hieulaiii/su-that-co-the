package dev.laihieudev.bodyatlas.learning.progress;

/**
 * Đánh dấu đã đọc một bài không tồn tại / chưa xuất bản.
 * Module learning có exception riêng thay vì dùng LessonNotFoundException của content (đó là lớp nội bộ của content).
 */
public class UnknownLessonException extends RuntimeException {

    public UnknownLessonException(String slug) {
        super("Không có bài đã xuất bản với slug \"" + slug + "\".");
    }
}
