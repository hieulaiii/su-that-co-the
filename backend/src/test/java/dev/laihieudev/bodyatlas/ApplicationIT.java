package dev.laihieudev.bodyatlas;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;

import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpStatus;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

/**
 * Integration test: khởi động toàn bộ app với PostgreSQL thật (Testcontainers).
 *
 * <p>{@link MockMvcTester}: API test kiểu AssertJ (Spring 6.2+), đọc như câu văn và báo lỗi rõ
 * hơn {@code MockMvc.perform(...).andExpect(...)} cũ.
 */
@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
class ApplicationIT {

    @Autowired
    MockMvcTester mvc;

    @Test
    void healthEndpointReportsUp() {
        assertThat(mvc.get().uri("/actuator/health"))
                .hasStatusOk()
                .bodyJson()
                .extractingPath("$.status")
                .isEqualTo("UP");
    }

    @Test
    void infoEndpointExposesDeployedCommit() {
        // Ở máy local không có RENDER_GIT_COMMIT nên giá trị mặc định là "local"
        assertThat(mvc.get().uri("/actuator/info"))
                .hasStatusOk()
                .bodyJson()
                .extractingPath("$.app.commit")
                .isEqualTo("local");
    }

    @Test
    void flywayMigrationsAreApplied(@Autowired Flyway flyway) {
        assertThat(flyway.info().applied()).isNotEmpty();
    }

    /**
     * Endpoint nhạy cảm (env chứa biến môi trường, beans lộ cấu trúc app) bị chặn bởi HAI lớp:
     * 1. application.yml chỉ expose health, info (trước M3, lớp này cho ra 404).
     * 2. Từ M3, Spring Security chặn trước cả lớp 1: quy tắc cuối {@code anyRequest().denyAll()}
     *    → khách nhận 401, kể cả ADMIN cũng nhận 403. Lỡ ai đó expose thêm endpoint thì vẫn không lộ.
     */
    @Test
    void sensitiveActuatorEndpointsAreNotExposed() {
        for (String uri : new String[] {"/actuator/env", "/actuator/beans"}) {
            assertThat(mvc.get().uri(uri)).hasStatus(HttpStatus.UNAUTHORIZED);
            assertThat(mvc.get().uri(uri).with(user("admin").roles("ADMIN"))).hasStatus(HttpStatus.FORBIDDEN);
        }
    }
}
