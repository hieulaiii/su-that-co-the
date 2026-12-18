package dev.laihieudev.bodyatlas.content.query;

import com.fasterxml.jackson.annotation.JsonValue;
import java.util.Locale;

/**
 * Trạng thái công khai của một câu hỏi. Khác với trạng thái phiên bản nội bộ (DRAFT, IN_REVIEW...):
 * người đọc chỉ cần biết "đã có bài" hay "đang soạn", không được thấy chi tiết quy trình duyệt.
 */
public enum QuestionStatus {
    PUBLISHED,
    PLANNED;

    /** JSON dùng chữ thường ("published") cho khớp quy ước của frontend. */
    @JsonValue
    public String json() {
        return name().toLowerCase(Locale.ROOT);
    }
}
