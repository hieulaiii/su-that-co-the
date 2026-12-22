-- =====================================================================
-- V6: Module learning (tiến độ học). Bảng của module này chỉ module learning được ghi.
--
-- Khoá ngoại sang app_user (module identity) và lesson (module content) vẫn đặt ở DB:
-- ranh giới module nằm ở CODE (learning không đọc bảng của module khác, chỉ gọi API công khai),
-- còn toàn vẹn dữ liệu thì DB giữ hộ. Xoá tài khoản → tiến độ bị xoá theo (ON DELETE CASCADE).
-- =====================================================================

-- Mỗi (người, bài) một dòng: đã đọc lần đầu khi nào, lần gần nhất khi nào.
CREATE TABLE lesson_progress (
    user_id       bigint      NOT NULL REFERENCES app_user (id) ON DELETE CASCADE,
    lesson_id     bigint      NOT NULL REFERENCES lesson (id) ON DELETE CASCADE,
    first_read_at timestamptz NOT NULL,
    last_read_at  timestamptz NOT NULL,
    PRIMARY KEY (user_id, lesson_id),
    CHECK (last_read_at >= first_read_at)
);

-- Mỗi lần nộp quiz một dòng (lịch sử, chỉ thêm không sửa). Lưu cả phiên bản bài để biết
-- điểm này ứng với nội dung nào: bài được sửa thì điểm cũ vẫn đúng với phiên bản cũ.
CREATE TABLE quiz_attempt (
    id                bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id           bigint      NOT NULL REFERENCES app_user (id) ON DELETE CASCADE,
    lesson_id         bigint      NOT NULL REFERENCES lesson (id) ON DELETE CASCADE,
    lesson_version_id bigint      NOT NULL REFERENCES lesson_version (id) ON DELETE CASCADE,
    score             integer     NOT NULL CHECK (score >= 0),
    total             integer     NOT NULL CHECK (total > 0 AND score <= total),
    attempted_at      timestamptz NOT NULL
);
-- Truy vấn chính: "các lần làm quiz của người X ở bài Y"
CREATE INDEX quiz_attempt_user_lesson_idx ON quiz_attempt (user_id, lesson_id);
