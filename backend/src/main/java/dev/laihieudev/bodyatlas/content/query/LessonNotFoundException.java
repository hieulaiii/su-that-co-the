package dev.laihieudev.bodyatlas.content.query;

/**
 * Không có câu hỏi với slug này, hoặc câu hỏi chưa có phiên bản xuất bản.
 *
 * <p>Là exception của nghiệp vụ, không phụ thuộc HTTP; lớp web ({@code ContentExceptionHandler})
 * mới quyết định trả 404 + ProblemDetail. Nhờ vậy service dùng lại được ở nơi không có HTTP (job, event).
 */
public class LessonNotFoundException extends RuntimeException {

    private final String slug;

    public LessonNotFoundException(String slug) {
        super("Không tìm thấy bài học đã xuất bản: " + slug);
        this.slug = slug;
    }

    public String slug() {
        return slug;
    }
}
