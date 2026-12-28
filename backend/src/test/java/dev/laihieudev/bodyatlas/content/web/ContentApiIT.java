package dev.laihieudev.bodyatlas.content.web;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;

import dev.laihieudev.bodyatlas.TestcontainersConfiguration;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

/**
 * Integration test API nội dung: app thật + PostgreSQL thật (Testcontainers) + dữ liệu thật từ Flyway V3.
 * Không mock repository → kiểm tra được cả SQL, mapping JSON, validation, ProblemDetail, header HTTP.
 */
@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
class ContentApiIT {

    private static final String LESSON = "vi-sao-bi-can-thi";

    @Autowired
    MockMvcTester mvc;

    @Nested
    class Catalog {

        @Test
        void trảHệCơQuanKèmSốCâuHỏi_vàTìnhHuống() {
            var response = mvc.get().uri("/api/catalog").exchange();

            assertThat(response).hasStatusOk();
            assertThat(response).headers().hasValue(HttpHeaders.CACHE_CONTROL, "max-age=300, public");
            assertThat(response)
                    .bodyJson()
                    .extractingPath("$.systems")
                    .asArray()
                    .hasSize(9);
            assertThat(response).bodyJson().extractingPath("$.systems[0].slug").isEqualTo("mat");
            assertThat(response)
                    .bodyJson()
                    .extractingPath("$.systems[0].questionCount")
                    .isEqualTo(3);
            assertThat(response)
                    .bodyJson()
                    .extractingPath("$.contexts")
                    .asArray()
                    .hasSize(6);
        }
    }

    @Nested
    class Questions {

        @Test
        void mặcĐịnh_bàiĐãXuấtBảnLênĐầu() {
            var response = mvc.get().uri("/api/questions").exchange();

            assertThat(response).hasStatusOk();
            assertThat(response).bodyJson().extractingPath("$.totalItems").isEqualTo(22);
            assertThat(response).bodyJson().extractingPath("$.items[0].slug").isEqualTo(LESSON);
            assertThat(response).bodyJson().extractingPath("$.items[0].status").isEqualTo("published");
            assertThat(response)
                    .bodyJson()
                    .extractingPath("$.items[0].contexts")
                    .asArray()
                    .containsExactly("man-hinh");
            // Bài xuất bản thứ hai (V5), rồi mới tới các câu đang soạn
            assertThat(response)
                    .bodyJson()
                    .extractingPath("$.items[1].slug")
                    .isEqualTo("vi-sao-chat-beo-khong-ve-gan-ngay");
            assertThat(response)
                    .bodyJson()
                    .extractingPath("$.items[2].slug")
                    .isEqualTo("luc-nao-co-the-dot-duong-luc-nao-dot-mo");
            assertThat(response).bodyJson().extractingPath("$.items[3].slug").isEqualTo("vi-sao-con-doi-den-dung-gio");
            assertThat(response)
                    .bodyJson()
                    .extractingPath("$.items[4].slug")
                    .isEqualTo("vi-sao-nguoi-beo-lan-nguoi-gay-deu-bi-tieu-duong");
            assertThat(response)
                    .bodyJson()
                    .extractingPath("$.items[5].slug")
                    .isEqualTo("vi-sao-duong-trong-mau-cao-lai-nguy-hiem");
            assertThat(response)
                    .bodyJson()
                    .extractingPath("$.items[6].slug")
                    .isEqualTo("nhin-an-that-su-lam-gi-trong-co-the");
            assertThat(response)
                    .bodyJson()
                    .extractingPath("$.items[7].slug")
                    .isEqualTo("bo-bua-sang-co-lam-dau-da-day-khong");
            assertThat(response)
                    .bodyJson()
                    .extractingPath("$.items[8].slug")
                    .isEqualTo("gout-that-ra-la-gi-va-chua-the-nao");
            assertThat(response)
                    .bodyJson()
                    .extractingPath("$.items[9].slug")
                    .isEqualTo("cholesterol-gay-benh-tim-mach-nhu-the-nao");
            assertThat(response)
                    .bodyJson()
                    .extractingPath("$.items[10].slug")
                    .isEqualTo("vi-sao-tinh-calo-khong-bao-gio-dung");
            assertThat(response).bodyJson().extractingPath("$.items[11].status").isEqualTo("planned");
            assertThat(response).bodyJson().extractingPath("$.items[11].teaser").isNull();
        }

        @Test
        void lọcTheoHệCơQuan_vàTìnhHuống() {
            assertThat(mvc.get().uri("/api/questions?system=mat"))
                    .bodyJson()
                    .extractingPath("$.totalItems")
                    .isEqualTo(3);
            assertThat(mvc.get().uri("/api/questions?context=an-uong"))
                    .bodyJson()
                    .extractingPath("$.items[*].slug")
                    .asArray()
                    .containsExactlyInAnyOrder(
                            "vi-sao-bi-nac",
                            "vi-sao-an-no-buon-ngu",
                            "vi-sao-chat-beo-khong-ve-gan-ngay",
                            "luc-nao-co-the-dot-duong-luc-nao-dot-mo",
                            "vi-sao-con-doi-den-dung-gio",
                            "vi-sao-nguoi-beo-lan-nguoi-gay-deu-bi-tieu-duong",
                            "vi-sao-duong-trong-mau-cao-lai-nguy-hiem",
                            "nhin-an-that-su-lam-gi-trong-co-the",
                            "bo-bua-sang-co-lam-dau-da-day-khong",
                            "gout-that-ra-la-gi-va-chua-the-nao",
                            "cholesterol-gay-benh-tim-mach-nhu-the-nao",
                            "vi-sao-tinh-calo-khong-bao-gio-dung");
        }

        @Test
        void phânTrang() {
            var response = mvc.get().uri("/api/questions?size=5&page=2").exchange();

            assertThat(response).bodyJson().extractingPath("$.items").asArray().hasSize(5);
            assertThat(response).bodyJson().extractingPath("$.totalPages").isEqualTo(5);
            assertThat(response).bodyJson().extractingPath("$.page").isEqualTo(2);
        }

        @Test
        void thamSốSai_trả400ProblemDetail() {
            var response = mvc.get().uri("/api/questions?size=500").exchange();

            assertThat(response).hasStatus(HttpStatus.BAD_REQUEST);
            assertThat(response).hasContentType(MediaType.APPLICATION_PROBLEM_JSON);
        }
    }

    @Nested
    class LessonDetail {

        @Test
        void trảPhiênBảnĐangXuấtBản_khôngLộĐápÁnQuiz() {
            var response = mvc.get().uri("/api/questions/" + LESSON).exchange();

            assertThat(response).hasStatusOk();
            var json = assertThat(response).bodyJson();
            json.extractingPath("$.question").isEqualTo("Vì sao bị cận thị?");
            json.extractingPath("$.interactive.diagram").isEqualTo("eye-optics");
            json.extractingPath("$.sections").asArray().hasSize(5);
            json.extractingPath("$.sources").asArray().hasSize(6);
            json.extractingPath("$.quiz[0].options").asArray().hasSize(3);
            json.doesNotHavePath("$.quiz[0].correctIndex");
            json.doesNotHavePath("$.quiz[0].explanation");
        }

        @Test
        void câuHỏiĐangSoạn_trả404ProblemDetail() {
            var response = mvc.get().uri("/api/questions/vi-sao-bi-nac").exchange();

            assertThat(response).hasStatus(HttpStatus.NOT_FOUND);
            assertThat(response).hasContentType(MediaType.APPLICATION_PROBLEM_JSON);
            assertThat(response).bodyJson().extractingPath("$.type").isEqualTo("/problems/lesson-not-found");
            assertThat(response).bodyJson().extractingPath("$.slug").isEqualTo("vi-sao-bi-nac");
        }

        @Test
        void slugKhôngHợpLệ_trả400() {
            assertThat(mvc.get().uri("/api/questions/KHONG_HOP_LE")).hasStatus(HttpStatus.BAD_REQUEST);
        }
    }

    @Nested
    class QuizCheck {

        @Autowired
        JdbcClient jdbc;

        long versionId;
        List<Long> questionIds;

        /** Lấy id thật từ DB (id do IDENTITY sinh ra nên không viết cứng trong test). */
        @BeforeEach
        void loadIds() {
            versionId = jdbc.sql("SELECT current_published_version_id FROM lesson WHERE slug = :slug")
                    .param("slug", LESSON)
                    .query(Long.class)
                    .single();
            questionIds = jdbc.sql("SELECT id FROM quiz_question WHERE lesson_version_id = :v ORDER BY position")
                    .param("v", versionId)
                    .query(Long.class)
                    .list();
        }

        private String body(long version, int... options) {
            var answers = new StringBuilder();
            for (int i = 0; i < options.length; i++) {
                if (i > 0) answers.append(',');
                answers.append("{\"questionId\":%d,\"optionIndex\":%d}".formatted(questionIds.get(i), options[i]));
            }
            return "{\"versionId\":%d,\"answers\":[%s]}".formatted(version, answers);
        }

        @Test
        void chấmĐiểmPhíaServer_vàTrảĐápÁnSauKhiNộp() {
            // Đáp án đúng của bài cận thị theo V3: 1, 1, 1 → nộp 1, 1, 0 thì đúng 2/3
            var response = mvc.post()
                    .with(csrf())
                    .uri("/api/questions/" + LESSON + "/quiz/check")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(body(versionId, 1, 1, 0))
                    .exchange();

            assertThat(response).hasStatusOk();
            assertThat(response).bodyJson().extractingPath("$.score").isEqualTo(2);
            assertThat(response).bodyJson().extractingPath("$.total").isEqualTo(3);
            assertThat(response)
                    .bodyJson()
                    .extractingPath("$.results[2].correct")
                    .isEqualTo(false);
            assertThat(response)
                    .bodyJson()
                    .extractingPath("$.results[2].correctIndex")
                    .isEqualTo(1);
        }

        @Test
        void phiênBảnCũ_trả400() {
            var response = mvc.post()
                    .with(csrf())
                    .uri("/api/questions/" + LESSON + "/quiz/check")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(body(versionId + 1000, 1))
                    .exchange();

            assertThat(response).hasStatus(HttpStatus.BAD_REQUEST);
            assertThat(response).bodyJson().extractingPath("$.type").isEqualTo("/problems/invalid-quiz-submission");
        }

        @Test
        void bàiNộpRỗng_bịBeanValidationChặn() {
            var response = mvc.post()
                    .with(csrf())
                    .uri("/api/questions/" + LESSON + "/quiz/check")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content("{\"versionId\":1,\"answers\":[]}")
                    .exchange();

            assertThat(response).hasStatus(HttpStatus.BAD_REQUEST);
        }
    }
}
