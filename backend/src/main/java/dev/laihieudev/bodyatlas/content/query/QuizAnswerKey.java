package dev.laihieudev.bodyatlas.content.query;

import java.util.List;

/**
 * Đáp án của bộ quiz thuộc một phiên bản bài học. Chỉ tồn tại trong server, dùng để chấm điểm.
 *
 * @param versionId phiên bản đang xuất bản tại thời điểm chấm
 */
public record QuizAnswerKey(long versionId, List<Entry> entries) {

    public QuizAnswerKey {
        entries = List.copyOf(entries);
    }

    /** Đáp án một câu: số lựa chọn (để kiểm tra chỉ số hợp lệ), đáp án đúng, lời giải thích. */
    public record Entry(long questionId, int optionCount, int correctIndex, String explanation) {}
}
