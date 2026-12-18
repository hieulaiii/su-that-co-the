package dev.laihieudev.bodyatlas.content.quiz;

/** Bài nộp không khớp với bộ câu hỏi hiện tại (câu lạ, trùng câu, chỉ số lựa chọn vượt giới hạn, bài đã đổi phiên bản). */
public class InvalidQuizSubmissionException extends RuntimeException {

    public InvalidQuizSubmissionException(String message) {
        super(message);
    }
}
