package dev.laihieudev.bodyatlas.content.quiz;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import dev.laihieudev.bodyatlas.content.query.QuizAnswerKey;
import dev.laihieudev.bodyatlas.content.query.QuizAnswerKey.Entry;
import dev.laihieudev.bodyatlas.content.quiz.QuizSubmission.Answer;
import java.util.List;
import org.junit.jupiter.api.Test;

/** Unit test thuần: không Spring, không DB → chạy trong mili-giây, đọc như đặc tả nghiệp vụ. */
class QuizGraderTest {

    private static final long VERSION = 7L;

    private final QuizAnswerKey key = new QuizAnswerKey(
            VERSION,
            List.of(new Entry(1L, 3, 1, "Vì B"), new Entry(2L, 3, 0, "Vì A"), new Entry(3L, 2, 1, "Vì cái thứ hai")));

    private static QuizSubmission submission(long version, Answer... answers) {
        return new QuizSubmission(version, List.of(answers));
    }

    @Test
    void chấmĐúngSai_vàTrảĐápÁnChoTừngCâu() {
        var result =
                QuizGrader.grade(key, submission(VERSION, new Answer(1L, 1), new Answer(2L, 2), new Answer(3L, 1)));

        assertThat(result.score()).isEqualTo(2);
        assertThat(result.total()).isEqualTo(3);
        assertThat(result.results())
                .extracting(QuizResult.QuestionResult::correct)
                .containsExactly(true, false, true);
        assertThat(result.results().get(1).correctIndex()).isZero();
        assertThat(result.results().get(1).explanation()).isEqualTo("Vì A");
    }

    @Test
    void câuBỏTrốngTínhLàSai_khôngNémLỗi() {
        var result = QuizGrader.grade(key, submission(VERSION, new Answer(1L, 1)));

        assertThat(result.score()).isEqualTo(1);
        assertThat(result.results().get(2).chosenIndex()).isNull();
        assertThat(result.results().get(2).correct()).isFalse();
    }

    @Test
    void từChối_khiBàiĐãĐổiPhiênBản() {
        assertThatThrownBy(() -> QuizGrader.grade(key, submission(VERSION + 1, new Answer(1L, 1))))
                .isInstanceOf(InvalidQuizSubmissionException.class)
                .hasMessageContaining("cập nhật");
    }

    @Test
    void từChối_câuHỏiKhôngThuộcBài() {
        assertThatThrownBy(() -> QuizGrader.grade(key, submission(VERSION, new Answer(99L, 0))))
                .isInstanceOf(InvalidQuizSubmissionException.class)
                .hasMessageContaining("không thuộc bài");
    }

    @Test
    void từChối_chỉSốLựaChọnVượtGiớiHạn() {
        assertThatThrownBy(() -> QuizGrader.grade(key, submission(VERSION, new Answer(3L, 2))))
                .isInstanceOf(InvalidQuizSubmissionException.class)
                .hasMessageContaining("chỉ có 2 lựa chọn");
    }

    @Test
    void từChối_trảLờiMộtCâuHaiLần() {
        assertThatThrownBy(() -> QuizGrader.grade(key, submission(VERSION, new Answer(1L, 1), new Answer(1L, 0))))
                .isInstanceOf(InvalidQuizSubmissionException.class)
                .hasMessageContaining("hai lần");
    }
}
