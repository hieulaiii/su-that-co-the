-- Migration đầu tiên: chỉ để Flyway khởi tạo bảng lịch sử `flyway_schema_history`.
-- Schema thật (topic, lesson, lesson_version...) bắt đầu từ V2 ở milestone M2.
--
-- Quy tắc: KHÔNG sửa file migration đã chạy ở bất kỳ môi trường nào.
-- Muốn đổi schema thì tạo file mới V<n+1>__mo_ta.sql.
SELECT 1;
