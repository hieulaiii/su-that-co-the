-- =====================================================================
-- V3: Dữ liệu nội dung ban đầu (taxonomy + danh mục câu hỏi + bài "Vì sao bị cận thị?").
-- Sinh tự động từ nội dung JSON của M1 (frontend/public/content, đã chuyển vào DB ở M2).
-- Lưu ý: sau thẻ $json$ luôn xuống dòng. Nếu ký tự đô-la đứng sát ngay trước dấu ngoặc nhọn mở,
-- Flyway hiểu đó là placeholder (biến thay thế, cú pháp đô-la + ngoặc nhọn) và báo lỗi
-- "No value provided for placeholder". Flyway quét cả phần chú thích, nên chú thích cũng không được chứa cú pháp đó.
-- Từ M4, nội dung mới được soạn qua khu quản trị chứ không thêm migration.
-- =====================================================================

INSERT INTO topic (slug, name, display_order) VALUES
    ('mat', 'Mắt và thị giác', 1),
    ('tai', 'Tai và thăng bằng', 2),
    ('tim-mach', 'Tim và tuần hoàn', 3),
    ('ho-hap', 'Hô hấp', 4),
    ('tieu-hoa', 'Tiêu hoá', 5),
    ('co-xuong', 'Cơ, xương, khớp', 6),
    ('than-kinh', 'Thần kinh và giấc ngủ', 7),
    ('da', 'Da và thân nhiệt', 8);

INSERT INTO life_context (slug, name, display_order) VALUES
    ('man-hinh', 'Học tập, màn hình', 1),
    ('an-uong', 'Ăn uống', 2),
    ('giac-ngu', 'Giấc ngủ', 3),
    ('van-dong', 'Vận động', 4),
    ('di-chuyen', 'Đi lại, di chuyển', 5),
    ('thoi-tiet', 'Thời tiết', 6);

INSERT INTO lesson (topic_id, slug, question, display_order)
SELECT t.id, v.slug, v.question, v.display_order
FROM (VALUES
    ('mat', 'vi-sao-bi-can-thi', 'Vì sao bị cận thị?', 1),
    ('mat', 'vi-sao-nhin-man-hinh-lau-bi-moi-mat', 'Vì sao nhìn màn hình lâu bị mỏi mắt?', 2),
    ('mat', 'vi-sao-ra-nang-hay-nheo-mat', 'Vì sao ra nắng gắt lại hay nheo mắt?', 3),
    ('tai', 'vi-sao-tai-u-khi-di-may-bay', 'Vì sao tai bị ù khi máy bay hạ cánh?', 4),
    ('tai', 'vi-sao-bi-say-xe', 'Vì sao bị say xe?', 5),
    ('tim-mach', 'vi-sao-dung-day-nhanh-bi-choang', 'Vì sao đứng dậy nhanh bị choáng?', 6),
    ('ho-hap', 'vi-sao-bi-nac', 'Vì sao bị nấc?', 7),
    ('than-kinh', 'vi-sao-ngap-lay', 'Vì sao thấy người khác ngáp mình cũng ngáp?', 8),
    ('tieu-hoa', 'vi-sao-an-no-buon-ngu', 'Vì sao ăn no lại buồn ngủ?', 9),
    ('co-xuong', 'vi-sao-bi-chuot-rut', 'Vì sao bị chuột rút?', 10),
    ('co-xuong', 'vi-sao-dau-co-sau-tap', 'Vì sao tập xong hôm sau mới đau cơ?', 11),
    ('da', 'vi-sao-noi-da-ga', 'Vì sao lạnh lại nổi da gà?', 12)
) AS v (topic_slug, slug, question, display_order)
JOIN topic t ON t.slug = v.topic_slug;

INSERT INTO lesson_context (lesson_id, context_id)
SELECT l.id, c.id
FROM (VALUES
    ('vi-sao-bi-can-thi', 'man-hinh'),
    ('vi-sao-nhin-man-hinh-lau-bi-moi-mat', 'man-hinh'),
    ('vi-sao-ra-nang-hay-nheo-mat', 'thoi-tiet'),
    ('vi-sao-tai-u-khi-di-may-bay', 'di-chuyen'),
    ('vi-sao-bi-say-xe', 'di-chuyen'),
    ('vi-sao-dung-day-nhanh-bi-choang', 'van-dong'),
    ('vi-sao-bi-nac', 'an-uong'),
    ('vi-sao-ngap-lay', 'giac-ngu'),
    ('vi-sao-an-no-buon-ngu', 'an-uong'),
    ('vi-sao-an-no-buon-ngu', 'giac-ngu'),
    ('vi-sao-bi-chuot-rut', 'van-dong'),
    ('vi-sao-bi-chuot-rut', 'giac-ngu'),
    ('vi-sao-dau-co-sau-tap', 'van-dong'),
    ('vi-sao-noi-da-ga', 'thoi-tiet')
) AS v (lesson_slug, context_slug)
JOIN lesson l ON l.slug = v.lesson_slug
JOIN life_context c ON c.slug = v.context_slug;

-- Bài "Vì sao bị cận thị?": phiên bản 1, đã xuất bản
INSERT INTO lesson_version (lesson_id, version_no, status, teaser, short_answer, body_json, interactive_config_json, published_at)
SELECT id, 1, 'PUBLISHED', 'Kéo dài nhãn cầu để thấy ảnh rơi trước võng mạc, rồi đeo thử kính để kéo nó về đúng chỗ.',
    'Ở dạng cận thị phổ biến nhất, nhãn cầu dài hơn mức mà giác mạc và thủy tinh thể có thể hội tụ vừa khít. Ánh sáng từ vật ở xa hội tụ ở phía trước võng mạc, nên khi chạm tới võng mạc thì ảnh đã nhoè.',
    $json$
[
  {
    "id": "mat-nhin-ro",
    "title": "Mắt nhìn rõ như thế nào?",
    "paragraphs": [
      "Ánh sáng đi qua giác mạc (lớp trong suốt phía trước) rồi qua thủy tinh thể. Hai bộ phận này bẻ cong ánh sáng để các tia từ cùng một điểm của vật gặp lại nhau đúng trên võng mạc, lớp tế bào cảm nhận ánh sáng ở đáy mắt.",
      "Khi điểm gặp nhau nằm đúng trên võng mạc, ảnh sắc nét. Nằm lệch về phía trước hay phía sau, ảnh trên võng mạc thành một vệt mờ."
    ]
  },
  {
    "id": "nhan-cau-dai",
    "title": "Điều gì xảy ra khi nhãn cầu dài ra?",
    "paragraphs": [
      "Kéo thanh trượt trục nhãn cầu lên trên 24 mm. Độ hội tụ của mắt giữ nguyên, nhưng võng mạc lùi ra xa. Điểm hội tụ giờ nằm phía trước võng mạc; các tia sáng gặp nhau rồi lại toả ra, đến võng mạc thì thành một vệt.",
      "Đó là cận thị do trục (axial myopia), dạng phổ biến nhất. Chỉ cần dài thêm rất ít: theo StatPearls, khoảng 0,35 mm dài thêm tương ứng với khoảng 1 điốp cận.",
      "Cận thị cũng có thể do giác mạc cong hơn hoặc thủy tinh thể hội tụ mạnh hơn bình thường; kết quả giống nhau là ánh sáng hội tụ quá sớm."
    ]
  },
  {
    "id": "kinh-cau-lom",
    "title": "Vì sao đeo kính cầu lõm lại nhìn rõ?",
    "paragraphs": [
      "Bật “Đeo kính trước mắt”. Kính cầu lõm (thấu kính phân kỳ, độ âm) làm chùm tia song song loe ra một chút trước khi vào mắt, giống như ánh sáng đến từ một điểm gần hơn.",
      "Mắt cận vốn nhìn rõ được vật ở gần. Khi ánh sáng “trông như” đến từ gần, mắt hội tụ nó lùi về phía sau, và nếu độ kính vừa khít thì điểm hội tụ rơi đúng lên võng mạc.",
      "Thử chỉnh độ kính: độ âm chưa đủ thì ảnh vẫn ở trước võng mạc, quá nhiều thì ảnh bị đẩy ra sau. Nút “Chọn độ kính vừa khít” tính sẵn độ kính theo mô hình."
    ]
  },
  {
    "id": "vien-thi",
    "title": "Còn viễn thị thì ngược lại",
    "paragraphs": [
      "Kéo trục nhãn cầu xuống dưới 24 mm. Nhãn cầu ngắn hơn nên điểm hội tụ nằm sau võng mạc. Lúc này cần kính cầu lồi (thấu kính hội tụ, độ dương) để hội tụ ánh sáng sớm hơn."
    ]
  },
  {
    "id": "ghi-nho",
    "title": "Ghi nhớ nhanh",
    "bullets": [
      "Cận thị: ánh sáng hội tụ trước võng mạc, thường do nhãn cầu dài.",
      "Kính cầu lõm (độ âm) làm tia sáng loe ra để mắt hội tụ chúng xa hơn, đúng lên võng mạc.",
      "Viễn thị: hội tụ sau võng mạc, thường do nhãn cầu ngắn; sửa bằng kính cầu lồi (độ dương).",
      "Độ kính thật phải do bác sĩ hoặc chuyên viên khúc xạ đo."
    ]
  }
]$json$::jsonb,
    $json$
{
  "type": "slider-model",
  "diagram": "eye-optics",
  "title": "Trục nhãn cầu, độ kính và điểm hội tụ",
  "parameters": [
    {
      "id": "axialLength",
      "label": "Trục nhãn cầu",
      "unit": "mm",
      "min": 21,
      "max": 28,
      "step": 0.1,
      "default": 24
    },
    {
      "id": "lensPower",
      "label": "Độ kính",
      "unit": "D",
      "min": -10,
      "max": 6,
      "step": 0.25,
      "default": -3,
      "visibleWhen": "glasses"
    }
  ],
  "toggles": [
    {
      "id": "glasses",
      "label": "Đeo kính trước mắt",
      "default": false
    }
  ],
  "presets": [
    {
      "label": "Mắt chuẩn của mô hình",
      "values": {
        "axialLength": 24,
        "glasses": 0
      }
    },
    {
      "label": "Dài hơn một chút",
      "values": {
        "axialLength": 25.5,
        "glasses": 0
      }
    },
    {
      "label": "Dài nhiều",
      "values": {
        "axialLength": 27.5,
        "glasses": 0
      }
    },
    {
      "label": "Ngắn hơn",
      "values": {
        "axialLength": 22.5,
        "glasses": 0
      }
    }
  ],
  "actions": [
    {
      "label": "Chọn độ kính vừa khít",
      "set": {
        "glasses": "1",
        "lensPower": "round(idealLens * 4) / 4"
      }
    }
  ],
  "readouts": [
    {
      "label": "Điểm hội tụ so với võng mạc",
      "expr": "focusShift",
      "unit": "mm",
      "digits": 2,
      "signed": true
    },
    {
      "label": "Độ khúc xạ của mắt (theo mô hình)",
      "expr": "refraction",
      "unit": "D",
      "digits": 2,
      "signed": true
    },
    {
      "label": "Độ kính vừa khít (theo mô hình)",
      "expr": "idealLens",
      "unit": "D",
      "digits": 2,
      "signed": true
    }
  ],
  "states": [
    {
      "when": "abs(focusShift) <= 0.08",
      "tone": "ok",
      "label": "Ảnh hội tụ đúng trên võng mạc: nhìn xa rõ nét."
    },
    {
      "when": "glasses && focusShift < 0",
      "tone": "warn",
      "label": "Kính chưa đủ độ: ảnh vẫn hội tụ trước võng mạc."
    },
    {
      "when": "glasses && focusShift > 0",
      "tone": "warn",
      "label": "Kính quá độ: ảnh bị đẩy ra sau võng mạc."
    },
    {
      "when": "focusShift < 0",
      "tone": "warn",
      "label": "Ảnh hội tụ trước võng mạc: nhìn xa bị mờ, giống mắt cận."
    },
    {
      "when": "focusShift > 0",
      "tone": "warn",
      "label": "Ảnh hội tụ sau võng mạc: nhìn xa bị mờ khi mắt không tự điều chỉnh, giống mắt viễn."
    }
  ],
  "note": "Mô hình mắt rút gọn: coi giác mạc và thủy tinh thể như một mặt khúc xạ duy nhất, mắt không điều tiết, kính đặt cách mắt 12 mm. Hình phóng đại theo chiều dọc. Con số chỉ để minh hoạ cơ chế, không dùng để tự đo mắt."
}$json$::jsonb,
    now()
FROM lesson WHERE slug = 'vi-sao-bi-can-thi';

UPDATE lesson l SET current_published_version_id = v.id
FROM lesson_version v
WHERE v.lesson_id = l.id AND l.slug = 'vi-sao-bi-can-thi' AND v.version_no = 1;

INSERT INTO source (lesson_version_id, position, title, publisher, url) VALUES
    ((SELECT v.id FROM lesson_version v JOIN lesson l ON l.id = v.lesson_id WHERE l.slug = 'vi-sao-bi-can-thi' AND v.version_no = 1), 1, 'Nearsightedness (Myopia)', 'National Eye Institute (NIH)', 'https://www.nei.nih.gov/eye-health-information/eye-conditions-and-diseases/nearsightedness-myopia'),
    ((SELECT v.id FROM lesson_version v JOIN lesson l ON l.id = v.lesson_id WHERE l.slug = 'vi-sao-bi-can-thi' AND v.version_no = 1), 2, 'A Blurry Worldview', 'NIH News in Health', 'https://newsinhealth.nih.gov/node/306'),
    ((SELECT v.id FROM lesson_version v JOIN lesson l ON l.id = v.lesson_id WHERE l.slug = 'vi-sao-bi-can-thi' AND v.version_no = 1), 3, 'Myopia and the Human Eye: A Primer (2024)', 'National Academies of Sciences, Engineering, and Medicine', 'https://www.nationalacademies.org/read/27734/chapter/4'),
    ((SELECT v.id FROM lesson_version v JOIN lesson l ON l.id = v.lesson_id WHERE l.slug = 'vi-sao-bi-can-thi' AND v.version_no = 1), 4, 'Myopia — StatPearls', 'NCBI Bookshelf', 'https://www.ncbi.nlm.nih.gov/books/NBK587350/'),
    ((SELECT v.id FROM lesson_version v JOIN lesson l ON l.id = v.lesson_id WHERE l.slug = 'vi-sao-bi-can-thi' AND v.version_no = 1), 5, 'Myopia', 'EyeWiki, American Academy of Ophthalmology', 'https://eyewiki.aao.org/Myopia'),
    ((SELECT v.id FROM lesson_version v JOIN lesson l ON l.id = v.lesson_id WHERE l.slug = 'vi-sao-bi-can-thi' AND v.version_no = 1), 6, 'Nearsightedness: Symptoms and causes', 'Mayo Clinic', 'https://www.mayoclinic.org/diseases-conditions/myopia/symptoms-causes/syc-20375556');

INSERT INTO quiz_question (lesson_version_id, position, text, options_json, correct_index, explanation) VALUES
    ((SELECT v.id FROM lesson_version v JOIN lesson l ON l.id = v.lesson_id WHERE l.slug = 'vi-sao-bi-can-thi' AND v.version_no = 1), 1, 'Ở mắt cận thị do trục, ảnh của vật ở xa hội tụ ở đâu?', $json$
[
  "Đúng trên võng mạc",
  "Phía trước võng mạc",
  "Phía sau võng mạc"
]$json$::jsonb, 1, 'Nhãn cầu dài hơn nên võng mạc nằm xa hơn điểm hội tụ; ảnh hội tụ trước võng mạc rồi toả ra thành vệt mờ.'),
    ((SELECT v.id FROM lesson_version v JOIN lesson l ON l.id = v.lesson_id WHERE l.slug = 'vi-sao-bi-can-thi' AND v.version_no = 1), 2, 'Kính cầu lõm giúp mắt cận nhìn rõ bằng cách nào?', $json$
[
  "Làm tia sáng hội tụ sớm hơn",
  "Làm tia sáng loe ra trước khi vào mắt, để mắt hội tụ chúng xa hơn",
  "Làm nhãn cầu ngắn lại"
]$json$::jsonb, 1, 'Thấu kính phân kỳ làm chùm tia loe ra như thể đến từ gần; mắt cận hội tụ chùm tia đó lùi về phía sau, đúng lên võng mạc.'),
    ((SELECT v.id FROM lesson_version v JOIN lesson l ON l.id = v.lesson_id WHERE l.slug = 'vi-sao-bi-can-thi' AND v.version_no = 1), 3, 'Trong mô hình, nếu đeo kính có độ âm lớn hơn mức cần, điều gì xảy ra?', $json$
[
  "Ảnh vẫn rõ nét",
  "Ảnh bị đẩy ra sau võng mạc",
  "Ảnh hội tụ trước võng mạc nhiều hơn"
]$json$::jsonb, 1, 'Kính quá độ làm tia loe ra quá nhiều, điểm hội tụ bị đẩy ra sau võng mạc nên ảnh lại mờ.');
