package dev.laihieudev.bodyatlas;

import static org.assertj.core.api.Assertions.assertThat;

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

    @Test
    void sensitiveActuatorEndpointsAreNotExposed() {
        assertThat(mvc.get().uri("/actuator/env")).hasStatus(HttpStatus.NOT_FOUND);
        assertThat(mvc.get().uri("/actuator/beans")).hasStatus(HttpStatus.NOT_FOUND);
    }
}
