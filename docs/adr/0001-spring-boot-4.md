# ADR 0001: Dùng Spring Boot 4.2 thay vì Spring Boot 3

- Trạng thái: Đã chấp nhận
- Ngày: 2026-12-14

## Bối cảnh

SPEC ghi "Spring Boot 3". Tại thời điểm khởi tạo dự án (12/2026):

- Dòng 3.5 (bản 3.x cuối cùng) đã hết hỗ trợ miễn phí từ 30/06/2026. Không còn bản vá bảo mật miễn phí.
- Spring Boot 4.2 ra tháng 11/2026, được hỗ trợ miễn phí đến cuối 2027.

## Quyết định

Dùng Spring Boot 4.2 + Java 21 (LTS).

## Hệ quả

Những khác biệt so với tài liệu/hướng dẫn Spring Boot 3 trên mạng:

| Spring Boot 3 | Spring Boot 4 |
|---|---|
| `spring-boot-starter-web` | `spring-boot-starter-webmvc` |
| `flyway-core` là đủ | cần thêm `spring-boot-starter-flyway` |
| `spring-boot-starter-test` dùng chung | mỗi starter có `-test` riêng (`spring-boot-starter-webmvc-test`...) |
| `org.springframework.boot.test.autoconfigure.web.servlet.*` | `org.springframework.boot.webmvc.test.autoconfigure.*` |
| Testcontainers 1.x: `org.testcontainers:postgresql` | Testcontainers 2.x: `org.testcontainers:testcontainers-postgresql`, class ở `org.testcontainers.postgresql` |
| Jackson 2 (`com.fasterxml.jackson`) | Jackson 3 (`tools.jackson`; riêng annotation vẫn ở `com.fasterxml.jackson.annotation`) |
| springdoc-openapi 2.x | springdoc-openapi 3.x (thêm ở M2) |
| `RestTemplate` | `RestClient` (RestTemplate sắp bị xoá) |

Khi đọc hướng dẫn cũ, kiểm tra lại tên artifact và package theo bảng trên.
