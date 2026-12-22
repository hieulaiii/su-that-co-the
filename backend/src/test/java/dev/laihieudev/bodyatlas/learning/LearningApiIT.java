package dev.laihieudev.bodyatlas.learning;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;

import dev.laihieudev.bodyatlas.TestcontainersConfiguration;
import dev.laihieudev.bodyatlas.identity.auth.AuthCookies;
import jakarta.servlet.http.Cookie;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

/**
 * Luồng tiến độ học đầu-cuối, đi qua CẢ BA module: identity (cookie) → content (chấm quiz, phát sự kiện)
 * → learning (nghe sự kiện, lưu, trả tiến độ). Mỗi test tạo người dùng mới nên không ảnh hưởng nhau.
 */
@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
class LearningApiIT {

    private static final String MYOPIA = "vi-sao-bi-can-thi";
    private static final String FAT = "vi-sao-chat-beo-khong-ve-gan-ngay";

    @Autowired
    MockMvcTester mvc;

    @Autowired
    JdbcClient jdbc;

    Cookie session;

    @BeforeEach
    void signUp() {
        String email = "learner-" + UUID.randomUUID() + "@example.com";
        var result = mvc.post()
                .uri("/api/auth/register")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"%s\",\"password\":\"mat-khau-du-dai-123\",\"displayName\":\"Người học\"}"
                        .formatted(email))
                .exchange();
        assertThat(result).hasStatus(HttpStatus.CREATED);
        session = result.getResponse().getCookie(AuthCookies.NAME);
        assertThat(session).isNotNull();
    }

    private MockMvcTester.MockMvcRequestBuilder markRead(String slug) {
        return mvc.put().uri("/api/me/progress/" + slug).with(csrf()).cookie(session);
    }

    @Test
    void chưaĐăngNhập_khôngXemĐượcTiếnĐộ() {
        assertThat(mvc.get().uri("/api/me/progress")).hasStatus(HttpStatus.UNAUTHORIZED);
    }

    @Test
    void ngườiMới_tiếnĐộRỗng() {
        var result = mvc.get().uri("/api/me/progress").cookie(session).exchange();

        assertThat(result).hasStatusOk();
        assertThat(result).bodyJson().extractingPath("$.lessons").asArray().isEmpty();
    }

    @Test
    void đánhDấuĐãĐọc_làIdempotent_vàBàiĐọcSauLênĐầu() {
        assertThat(markRead(MYOPIA).exchange()).hasStatus(HttpStatus.NO_CONTENT);
        assertThat(markRead(FAT).exchange()).hasStatus(HttpStatus.NO_CONTENT);
        assertThat(markRead(FAT).exchange()).hasStatus(HttpStatus.NO_CONTENT); // lần 2: không tạo dòng mới

        var result = mvc.get().uri("/api/me/progress").cookie(session).exchange();

        assertThat(result).bodyJson().extractingPath("$.lessons").asArray().hasSize(2);
        assertThat(result).bodyJson().extractingPath("$.lessons[0].slug").isEqualTo(FAT);
        assertThat(result)
                .bodyJson()
                .extractingPath("$.lessons[0].quizAttempts")
                .isEqualTo(0);
        assertThat(result).bodyJson().extractingPath("$.lessons[0].bestScore").isNull();
    }

    @Test
    void bàiKhôngTồnTạiHoặcChưaXuấtBản_trả404() {
        assertThat(markRead("khong-co-bai-nay").exchange()).hasStatus(HttpStatus.NOT_FOUND);
        // Có trong danh mục nhưng đang soạn
        assertThat(markRead("vi-sao-bi-nac").exchange()).hasStatus(HttpStatus.NOT_FOUND);
    }

    @Test
    void nộpQuizKhiĐãĐăngNhập_đượcLưuQuaSựKiện_vàGiữLầnTốtNhất() {
        submitMyopiaQuiz(1, 1, 0); // 2/3
        submitMyopiaQuiz(1, 1, 1); // 3/3
        submitMyopiaQuiz(0, 0, 0); // 0/3

        var result = mvc.get().uri("/api/me/progress").cookie(session).exchange();

        // Không gọi PUT: làm quiz tự tính là đã đọc
        assertThat(result).bodyJson().extractingPath("$.lessons[0].slug").isEqualTo(MYOPIA);
        assertThat(result)
                .bodyJson()
                .extractingPath("$.lessons[0].quizAttempts")
                .isEqualTo(3);
        assertThat(result).bodyJson().extractingPath("$.lessons[0].bestScore").isEqualTo(3);
        assertThat(result).bodyJson().extractingPath("$.lessons[0].bestTotal").isEqualTo(3);
    }

    @Test
    void kháchNộpQuiz_vẫnĐượcChấm_nhưngKhôngLưuGì() {
        long before =
                jdbc.sql("SELECT count(*) FROM quiz_attempt").query(Long.class).single();

        var result = mvc.post()
                .uri("/api/questions/" + MYOPIA + "/quiz/check")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(myopiaAnswers(1, 1, 1))
                .exchange();

        assertThat(result).hasStatusOk();
        assertThat(jdbc.sql("SELECT count(*) FROM quiz_attempt")
                        .query(Long.class)
                        .single())
                .isEqualTo(before);
    }

    private void submitMyopiaQuiz(int... options) {
        var result = mvc.post()
                .uri("/api/questions/" + MYOPIA + "/quiz/check")
                .with(csrf())
                .cookie(session)
                .contentType(MediaType.APPLICATION_JSON)
                .content(myopiaAnswers(options))
                .exchange();
        assertThat(result).hasStatusOk();
    }

    private String myopiaAnswers(int... options) {
        long versionId = jdbc.sql("SELECT current_published_version_id FROM lesson WHERE slug = :slug")
                .param("slug", MYOPIA)
                .query(Long.class)
                .single();
        List<Long> questionIds = jdbc.sql("SELECT id FROM quiz_question WHERE lesson_version_id = :v ORDER BY position")
                .param("v", versionId)
                .query(Long.class)
                .list();
        var answers = new StringBuilder();
        for (int i = 0; i < options.length; i++) {
            if (i > 0) answers.append(',');
            answers.append("{\"questionId\":%d,\"optionIndex\":%d}".formatted(questionIds.get(i), options[i]));
        }
        return "{\"versionId\":%d,\"answers\":[%s]}".formatted(versionId, answers);
    }
}
