package dev.laihieudev.bodyatlas.content.query;

import com.fasterxml.jackson.annotation.JsonRawValue;

/**
 * Câu hỏi quiz gửi cho người đọc — CỐ Ý không có đáp án đúng và lời giải thích.
 * Nếu gửi đáp án xuống trình duyệt thì ai cũng xem được trong DevTools, và điểm do client tự chấm
 * không còn ý nghĩa. Đáp án chỉ trả về sau khi nộp bài (POST .../quiz/check).
 *
 * @param options mảng JSON lấy thẳng từ cột jsonb; {@code @JsonRawValue} ghi nguyên văn, không parse lại
 */
public record QuizQuestionView(
        long id, String text, @JsonRawValue String options) {}
