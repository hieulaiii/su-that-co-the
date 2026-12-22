-- =====================================================================
-- V4: Tài khoản người dùng (M3, module identity — ADR 0007)
--
-- Không lưu mật khẩu: chỉ lưu chuỗi băm BCrypt kèm tiền tố thuật toán, ví dụ "{bcrypt}$2a$10$...".
-- Tiền tố cho phép sau này đổi thuật toán (argon2...) mà không bắt mọi người đặt lại mật khẩu.
-- =====================================================================

CREATE TABLE app_user (
    id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    -- Email luôn lưu chữ thường (chuẩn hoá ở Java); CHECK chặn dữ liệu sai lọt vào bằng đường khác
    email         text NOT NULL CHECK (email = lower(email) AND length(email) BETWEEN 3 AND 254),
    password_hash text NOT NULL,
    display_name  text NOT NULL CHECK (length(display_name) BETWEEN 1 AND 60),
    created_at    timestamptz NOT NULL DEFAULT now()
);
-- UNIQUE là chốt chặn cuối khi 2 người đăng ký cùng email cùng lúc (race condition)
CREATE UNIQUE INDEX app_user_email_uq ON app_user (email);

-- Vai trò (SPEC 6.1): USER mặc định khi đăng ký; EDITOR/REVIEWER/ADMIN dùng cho khu quản trị (M4)
CREATE TABLE user_role (
    user_id bigint NOT NULL REFERENCES app_user (id) ON DELETE CASCADE,
    role    text   NOT NULL CHECK (role IN ('USER', 'EDITOR', 'REVIEWER', 'ADMIN')),
    PRIMARY KEY (user_id, role)
);
