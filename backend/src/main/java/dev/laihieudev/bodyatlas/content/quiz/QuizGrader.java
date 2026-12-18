package dev.laihieudev.bodyatlas.content.quiz;

import dev.laihieudev.bodyatlas.content.query.QuizAnswerKey;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Chấm quiz — logic THUẦN: không Spring, không DB, không HTTP.
 * Nhờ vậy unit test chạy trong mili-giây và đọc như đặc tả nghiệp vụ (xem QuizGraderTest).
 *
 * <p>Quy tắc:
 *
 * <ul>
 *   <li>Bài nộp phải thuộc đúng phiên bản đang xuất bản (nếu bài vừa được cập nhật, câu hỏi có thể đã khác).
 *   <li>Mỗi câu hỏi chỉ được trả lời một lần, và phải thuộc bộ quiz này.
 *   <li>Chỉ số lựa chọn phải nằm trong số lựa chọn của câu.
 *   <li>Câu bỏ trống tính là sai (không ném lỗi): người đọc vẫn xem được đáp án.
 * </ul>
 */
final class QuizGrader {

    private QuizGrader() {}

    static QuizResult grade(QuizAnswerKey key, QuizSubmission submission) {
        if (submission.versionId() != key.versionId()) {
            throw new InvalidQuizSubmissionException("Bài học vừa được cập nhật. Hãy tải lại trang rồi làm lại quiz.");
        }

        Map<Long, QuizAnswerKey.Entry> entries = new HashMap<>();
        key.entries().forEach(e -> entries.put(e.questionId(), e));

        Map<Long, Integer> chosen = new HashMap<>();
        for (QuizSubmission.Answer answer : submission.answers()) {
            QuizAnswerKey.Entry entry = entries.get(answer.questionId());
            if (entry == null) {
                throw new InvalidQuizSubmissionException("Câu hỏi " + answer.questionId() + " không thuộc bài này.");
            }
            if (answer.optionIndex() >= entry.optionCount()) {
                throw new InvalidQuizSubmissionException(
                        "Câu hỏi " + answer.questionId() + " chỉ có " + entry.optionCount() + " lựa chọn.");
            }
            if (chosen.putIfAbsent(answer.questionId(), answer.optionIndex()) != null) {
                throw new InvalidQuizSubmissionException("Câu hỏi " + answer.questionId() + " được trả lời hai lần.");
            }
        }

        List<QuizResult.QuestionResult> results = key.entries().stream()
                .map(e -> {
                    Integer pick = chosen.get(e.questionId());
                    boolean correct = pick != null && pick == e.correctIndex();
                    return new QuizResult.QuestionResult(
                            e.questionId(), pick, e.correctIndex(), correct, e.explanation());
                })
                .toList();

        int score = (int)
                results.stream().filter(QuizResult.QuestionResult::correct).count();
        return new QuizResult(score, results.size(), results);
    }
}
