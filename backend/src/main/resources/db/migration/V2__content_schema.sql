-- =====================================================================
-- V2: Schema nội dung (SPEC 6.1, cập nhật theo hướng "Vì sao…?" — ADR 0005, 0006)
--
-- Ý tưởng chính:
--   lesson          = "câu hỏi" (danh tính ổn định: slug, câu hỏi, thuộc hệ cơ quan nào)
--   lesson_version  = nội dung trả lời; mỗi lần sửa bài đã xuất bản tạo phiên bản MỚI (không sửa đè)
--   lesson.current_published_version_id trỏ tới phiên bản đang hiển thị công khai (NULL = đang soạn)
--
-- Quy ước: dùng text thay varchar(n) (Postgres xử lý như nhau, đỡ phải đoán độ dài),
-- ràng buộc độ dài/định dạng bằng CHECK để lỗi dữ liệu bị chặn ngay ở DB.
-- =====================================================================

-- Hệ cơ quan (SPEC gọi là topic): Mắt, Tai, Tim mạch...
CREATE TABLE topic (
    id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    slug          text    NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
    name          text    NOT NULL CHECK (length(name) BETWEEN 1 AND 100),
    description   text,
    display_order integer NOT NULL DEFAULT 0
);

-- Tình huống đời sống: Ăn uống, Giấc ngủ... ("context" là từ quá chung nên đặt life_context)
CREATE TABLE life_context (
    id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    slug          text    NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
    name          text    NOT NULL CHECK (length(name) BETWEEN 1 AND 100),
    display_order integer NOT NULL DEFAULT 0
);

CREATE TABLE lesson (
    id                           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    topic_id                     bigint  NOT NULL REFERENCES topic (id),
    slug                         text    NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
    question                     text    NOT NULL CHECK (length(question) BETWEEN 5 AND 200),
    display_order                integer NOT NULL DEFAULT 0,
    -- FK tới lesson_version được thêm SAU khi tạo bảng đó (hai bảng trỏ vào nhau)
    current_published_version_id bigint,
    created_at                   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX lesson_topic_idx ON lesson (topic_id);

-- Bảng nối nhiều–nhiều: một câu hỏi thuộc nhiều tình huống
CREATE TABLE lesson_context (
    lesson_id  bigint NOT NULL REFERENCES lesson (id) ON DELETE CASCADE,
    context_id bigint NOT NULL REFERENCES life_context (id),
    PRIMARY KEY (lesson_id, context_id)
);
-- PK (lesson_id, context_id) đã phục vụ truy vấn theo lesson; cần thêm chiều ngược lại để lọc theo tình huống
CREATE INDEX lesson_context_context_idx ON lesson_context (context_id);

CREATE TABLE lesson_version (
    id                      bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    lesson_id               bigint  NOT NULL REFERENCES lesson (id) ON DELETE CASCADE,
    version_no              integer NOT NULL CHECK (version_no > 0),
    status                  text    NOT NULL CHECK (status IN ('DRAFT', 'IN_REVIEW', 'PUBLISHED', 'REJECTED', 'ARCHIVED')),
    teaser                  text    CHECK (length(teaser) <= 300),
    short_answer            text    NOT NULL,
    -- Các mục giải thích và cấu hình mô hình tương tác: cấu trúc linh hoạt → jsonb.
    -- CHECK jsonb_typeof bảo đảm ít nhất đúng kiểu gốc (mảng / object).
    body_json               jsonb   NOT NULL CHECK (jsonb_typeof(body_json) = 'array'),
    interactive_config_json jsonb   CHECK (jsonb_typeof(interactive_config_json) = 'object'),
    created_by              bigint, -- FK tới app_user ở M3 (chưa có bảng user)
    reviewed_by             bigint,
    review_note             text,
    created_at              timestamptz NOT NULL DEFAULT now(),
    published_at            timestamptz,
    -- Optimistic locking (@Version ở M4): hai người cùng sửa một bản nháp, người lưu sau sẽ bị báo xung đột
    row_version             integer NOT NULL DEFAULT 0,
    UNIQUE (lesson_id, version_no),
    CHECK ((status = 'PUBLISHED') = (published_at IS NOT NULL) OR status = 'ARCHIVED')
);

ALTER TABLE lesson
    ADD CONSTRAINT lesson_current_published_version_fk
    FOREIGN KEY (current_published_version_id) REFERENCES lesson_version (id);

-- Nguồn tham khảo: SPEC bắt buộc mỗi bài ít nhất 1 nguồn (kiểm tra ở bước gửi duyệt, M4)
CREATE TABLE source (
    id                bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    lesson_version_id bigint  NOT NULL REFERENCES lesson_version (id) ON DELETE CASCADE,
    position          integer NOT NULL,
    title             text    NOT NULL,
    publisher         text    NOT NULL,
    url               text    NOT NULL CHECK (url ~ '^https?://'),
    UNIQUE (lesson_version_id, position)
);

CREATE TABLE quiz_question (
    id                bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    lesson_version_id bigint  NOT NULL REFERENCES lesson_version (id) ON DELETE CASCADE,
    position          integer NOT NULL,
    text              text    NOT NULL,
    options_json      jsonb   NOT NULL CHECK (jsonb_typeof(options_json) = 'array' AND jsonb_array_length(options_json) >= 2),
    correct_index     integer NOT NULL CHECK (correct_index >= 0 AND correct_index < jsonb_array_length(options_json)),
    explanation       text    NOT NULL,
    UNIQUE (lesson_version_id, position)
);
