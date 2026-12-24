-- =====================================================================
-- V10: Bài "Vì sao đường trong máu cao lại nguy hiểm?" (cụm Năng lượng, cạnh bài insulin).
-- Ý tưởng nội dung do người dùng đề xuất; bổ sung con số có nguồn và chỉnh các chỗ dễ hiểu sai:
-- - "máu đặc hơn" → đúng là tăng độ thẩm thấu (kéo nước), không phải độ nhớt;
-- - HbA1c tự nó không gây hại, chỉ là dấu vết đo được của việc đường dính protein; tổn thương mạch nhỏ
--   còn đi qua các con đường khác (polyol, PKC, hexosamine) chứ không chỉ glycation;
-- - "đói giữa kho đầy" và ketone chủ yếu xảy ra khi THIẾU insulin (típ 1 chưa điều trị), không phải ở mọi
--   người kháng insulin.
-- Mô hình tương tác mới "glucose-gauge": thanh trượt đường huyết, bốn nơi phản ứng (não, thận, tế bào,
-- hồng cầu). Ngưỡng trong cấu hình đều có nguồn: ADA (3,0 / 3,9 / 5,6 mmol/L) và ngưỡng thận ~10 mmol/L.
-- Lưu ý Flyway: sau thẻ $json$ luôn xuống dòng (xem V3). Trong JSON dùng ngoặc kép cong “ ” cho trích dẫn.
-- =====================================================================

INSERT INTO lesson (topic_id, slug, question, display_order)
SELECT id, 'vi-sao-duong-trong-mau-cao-lai-nguy-hiem', 'Vì sao đường trong máu cao lại nguy hiểm?', 17
FROM topic WHERE slug = 'nang-luong';

INSERT INTO lesson_context (lesson_id, context_id)
SELECT l.id, c.id FROM lesson l, life_context c
WHERE l.slug = 'vi-sao-duong-trong-mau-cao-lai-nguy-hiem' AND c.slug = 'an-uong';

INSERT INTO lesson_version (lesson_id, version_no, status, teaser, short_answer, body_json, interactive_config_json, published_at)
SELECT id, 1, 'PUBLISHED',
    'Kéo thanh đường huyết lên xuống và xem não, thận, tế bào, hồng cầu phản ứng ra sao.',
    'Cả máu của một người lớn chỉ chứa khoảng 4 gam glucose, chưa tới một thìa cà phê, và cơ thể giữ lượng này trong khoảng hẹp. Cao kéo dài thì đường lọt qua thận kéo theo nước, dính dần vào protein và làm hỏng mạch nhỏ ở mắt, thận, dây thần kinh; nếu cao vì thiếu insulin thì tế bào còn đói giữa kho đầy và sinh ketone làm máu chua. Thấp quá cũng nguy hiểm vì não cần glucose liên tục. Vì vậy mục tiêu là giữ trong khoảng, không phải càng thấp càng tốt.',
    $json$
[
  {
    "id": "hang-tren-xe",
    "title": "Đường trong máu là hàng trên xe, không phải hàng trong kho",
    "paragraphs": [
      "Tế bào cần glucose để tạo ATP, nhưng glucose trong máu chỉ là hàng đang được chở đi; nơi dùng là tế bào, nơi cất là gan và cơ (dạng glycogen). Lượng hàng trên xe rất nhỏ: một người 70 kg chỉ có khoảng 4 gam glucose lưu hành trong máu, ít hơn một thìa cà phê, và cơ thể có cả một hệ điều khiển để giữ lượng này gần như không đổi.",
      "Bộ điều khiển hoạt động như bộ điều nhiệt. Ăn xong, đường vào máu, tụy tiết insulin để cơ và mỡ đưa cửa GLUT4 lên lấy đường vào, gan cất bớt thành glycogen (xem bài insulin). Lúc đói, glucagon bảo gan nhả glycogen ra để máu không cạn. Theo tiêu chuẩn của Hiệp hội Đái tháo đường Hoa Kỳ (ADA), đường huyết lúc đói dưới 5,6 mmol/L (100 mg/dL) là bình thường, từ 7,0 mmol/L (126 mg/dL) trở lên là ngưỡng chẩn đoán đái tháo đường."
    ]
  },
  {
    "id": "mat-nuoc",
    "title": "Hệ luỵ 1: thận để lọt đường, kéo theo nước",
    "paragraphs": [
      "Mỗi ngày thận lọc khoảng 180 gam glucose và lấy lại gần như toàn bộ, phần lớn nhờ kênh SGLT2. Nhưng sức lấy lại có giới hạn: khi đường huyết vượt khoảng 10 mmol/L (180 mg/dL), đường bắt đầu lọt vào nước tiểu. Ngưỡng này khác nhau giữa người với người. Đường trong nước tiểu kéo nước theo, nên người đường huyết cao đi tiểu nhiều và khát nhiều.",
      "Câu “đường làm máu đặc” nên hiểu là làm máu đậm đặc chất tan hơn (tăng độ thẩm thấu), không phải làm máu sánh lại. Bình thường glucose chỉ chiếm phần nhỏ trong độ thẩm thấu của máu, chủ yếu là natri. Khi đường huyết lên rất cao, trên 33 mmol/L (600 mg/dL) như trong tình trạng tăng áp lực thẩm thấu (HHS), glucose kéo nước ra khỏi tế bào và cơ thể mất nước nặng."
    ]
  },
  {
    "id": "dinh-protein",
    "title": "Hệ luỵ 2: đường dính vào protein, mạch nhỏ hỏng dần",
    "paragraphs": [
      "Glucose có thể tự gắn lên protein mà không cần enzyme (glycation). Hemoglobin trong hồng cầu cũng bị gắn như vậy, và tỷ lệ hemoglobin bị gắn chính là HbA1c. Hồng cầu sống khoảng 120 ngày, nên HbA1c phản ánh đường huyết trung bình khoảng 2-3 tháng: vài giờ đường cao sau một bữa ăn gần như không làm nó đổi. Nghiên cứu ADAG đưa ra công thức đổi qua lại: đường huyết trung bình (mg/dL) = 28,7 × HbA1c − 46,7, ví dụ HbA1c 7% ứng với khoảng 154 mg/dL (8,6 mmol/L). Theo ADA, HbA1c từ 6,5% là ngưỡng chẩn đoán đái tháo đường, 5,7-6,4% là tiền đái tháo đường.",
      "Bản thân HbA1c không gây hại; nó là dấu vết đo được của cùng quá trình đang xảy ra ở những protein khác. Tổn thương do đường cao đi qua nhiều con đường cùng lúc: sản phẩm glycation bền (AGE), con đường polyol, kích hoạt PKC và con đường hexosamine, mà theo Brownlee đều bắt nguồn từ việc ty thể sinh quá nhiều gốc superoxide khi tế bào bị ngập đường. Nơi chịu rõ nhất là mạch máu nhỏ: võng mạc, thận, dây thần kinh.",
      "Bằng chứng mạnh nhất là thử nghiệm DCCT: ở người típ 1, giữ đường huyết gần bình thường làm giảm 76% nguy cơ xuất hiện bệnh võng mạc so với điều trị thông thường, và giảm rõ cả bệnh thận, bệnh thần kinh."
    ]
  },
  {
    "id": "doi-giua-kho-day",
    "title": "Hệ luỵ 3: đói giữa kho đầy, khi thiếu insulin",
    "paragraphs": [
      "Khi gần như không có insulin (ví dụ típ 1 chưa được điều trị hoặc bỏ tiêm), cửa GLUT4 không mở: đường ứ trong máu mà tế bào vẫn thiếu nhiên liệu. Cơ thể chuyển sang phân giải mỡ thật mạnh, gan biến axit béo thành ketone. Ketone là axit; nhiều quá thì máu bị chua, gọi là nhiễm toan ceton (DKA). Theo đồng thuận quốc tế 2024, DKA được chẩn đoán khi có đủ ba điều: đường huyết từ 11,1 mmol/L (200 mg/dL) hoặc đã biết có đái tháo đường, ketone máu (beta-hydroxybutyrate) từ 3,0 mmol/L, và pH máu dưới 7,3 hoặc bicarbonate dưới 18 mmol/L.",
      "Điểm hay bị nhầm: không phải ai đường huyết cao cũng sinh nhiều ketone. Ở típ 2 vẫn còn insulin, kể cả khi đường huyết rất cao như trong HHS, ketone thường không tăng nặng vì lượng insulin còn lại vẫn kìm được việc phân giải mỡ. Ketone trong máu cũng không phải lúc nào cũng xấu: khi nhịn ăn hay ăn ít tinh bột, cơ thể có insulin vẫn tạo một lượng ketone vừa phải để dùng làm nhiên liệu (xem bài đốt đường, đốt mỡ)."
    ]
  },
  {
    "id": "ha-duong-huyet",
    "title": "Thấp quá cũng nguy hiểm: não không có kho",
    "paragraphs": [
      "Não chỉ nặng khoảng 2% cơ thể nhưng dùng khoảng một phần tư lượng glucose của cơ thể, chừng 110 gam mỗi ngày ở người trẻ lúc nghỉ, và dự trữ năng lượng của nó rất nhỏ. Vì vậy não phụ thuộc vào dòng glucose liên tục từ máu.",
      "ADA chia hạ đường huyết thành ba mức: mức 1 dưới 3,9 mmol/L (70 mg/dL); mức 2 dưới 3,0 mmol/L (54 mg/dL); mức 3 là khi người bệnh lú lẫn hoặc không tự xử lý được, cần người khác giúp, bất kể con số. Ở người đái tháo đường, hạ đường huyết hay gặp nhất là do thuốc, đặc biệt là insulin. Trong DCCT, nhóm kiểm soát chặt có số lần hạ đường huyết nặng tăng gấp 2-3 lần. Đó là lý do mục tiêu là giữ đường huyết trong một khoảng, không phải càng thấp càng tốt."
    ]
  },
  {
    "id": "sau-an",
    "title": "Đường lên sau bữa ăn có đáng lo không?",
    "paragraphs": [
      "Đường huyết tăng vài giờ sau ăn rồi trở về là bình thường; ở người khỏe, hai giờ sau khi uống 75 gam glucose, đường huyết dưới 7,8 mmol/L (140 mg/dL). Điều nguy hiểm là mức cao kéo dài nhiều tháng, nhiều năm, như trong đái tháo đường không được kiểm soát. Nếu lo về chỉ số của mình, hãy xét nghiệm (đường huyết lúc đói, HbA1c) và hỏi bác sĩ; bài học này không thay cho chẩn đoán."
    ]
  },
  {
    "id": "tom-tat",
    "title": "Tóm tắt",
    "bullets": [
      "Cả máu chỉ chứa khoảng 4 gam glucose; cơ thể giữ nó trong khoảng hẹp bằng insulin và glucagon.",
      "Vượt khoảng 10 mmol/L (180 mg/dL), đường lọt qua thận kéo theo nước: tiểu nhiều, khát nhiều.",
      "Cao kéo dài nhiều tháng: đường dính vào protein (HbA1c đo điều này) và làm hỏng mạch nhỏ ở mắt, thận, dây thần kinh.",
      "Thiếu insulin: tế bào đói giữa kho đầy, đốt mỡ, sinh ketone, có thể gây nhiễm toan.",
      "Dưới 3,9 mmol/L (70 mg/dL) là hạ đường huyết; não chịu trước vì gần như không có dự trữ."
    ]
  }
]$json$::jsonb,
    $json$
{
  "type": "glucose-gauge",
  "title": "Thang đường huyết",
  "min": 2,
  "max": 22,
  "thresholds": { "hypoSevere": 3.0, "hypo": 3.9, "normalTop": 5.6, "renal": 10 },
  "thresholdsMg": { "hypoSevere": 54, "hypo": 70, "normalTop": 100, "renal": 180 },
  "presets": [
    {
      "id": "luc-doi", "label": "Lúc đói, người khỏe",
      "mmol": 4.9, "duration": "hours", "insulin": "enough",
      "note": "Mốc so sánh. Não, tế bào đủ nhiên liệu, thận giữ lại toàn bộ đường, hồng cầu sạch."
    },
    {
      "id": "sau-an", "label": "Sau bữa ăn, người khỏe",
      "mmol": 7.2, "duration": "hours", "insulin": "enough",
      "note": "Đường tăng vài giờ rồi về. Chưa tới ngưỡng thận, chưa đủ lâu để đổi HbA1c: không hệ luỵ nào."
    },
    {
      "id": "tien-td", "label": "Tiền đái tháo đường",
      "mmol": 6.6, "duration": "months", "insulin": "enough",
      "note": "Trung bình nhỉnh hơn bình thường trong nhiều tháng: HbA1c ước tính vào vùng 5,7-6,4%. Chưa lọt qua thận, nhưng đường đã bắt đầu dính nhiều hơn."
    },
    {
      "id": "td-kem", "label": "Đái tháo đường kiểm soát kém",
      "mmol": 12, "duration": "months", "insulin": "enough",
      "note": "Trung bình trên ngưỡng thận suốt nhiều tháng: tiểu nhiều, khát nhiều, và đường dính protein tích luỹ (HbA1c ước tính khoảng 9%). Đây là tình trạng làm hỏng mạch nhỏ theo năm tháng."
    },
    {
      "id": "thieu-insulin", "label": "Thiếu insulin",
      "mmol": 18, "duration": "hours", "insulin": "lacking",
      "note": "Ví dụ típ 1 chưa điều trị hoặc bỏ tiêm. Máu đầy đường mà tế bào đói, mỡ bị đốt mạnh, ketone tràn vào máu. Cần cấp cứu."
    },
    {
      "id": "ha-duong-huyet", "label": "Hạ đường huyết",
      "mmol": 2.8, "duration": "hours", "insulin": "enough",
      "note": "Dưới 3,0 mmol/L (54 mg/dL) là hạ đường huyết mức 2. Não thiếu nhiên liệu trước tiên. Ở người đái tháo đường, nguyên nhân hay gặp nhất là thuốc, nhất là insulin."
    }
  ],
  "cards": {
    "water": { "title": "Mất nước", "text": "Vượt ngưỡng thận, đường lọt vào nước tiểu và kéo nước theo: tiểu nhiều, khát nhiều." },
    "glycation": { "title": "Đường dính vào protein", "text": "Kéo dài nhiều tháng, đường gắn lên protein không cần enzyme. HbA1c đo điều này trên hemoglobin." },
    "starving": { "title": "Đói giữa kho đầy", "text": "Thiếu insulin, đường không vào được tế bào; cơ thể đốt mỡ, sinh ketone làm máu chua." },
    "brain": { "title": "Não thiếu nhiên liệu", "text": "Dưới ngưỡng hạ đường huyết, não chịu trước vì gần như chỉ dùng glucose và có rất ít dự trữ." }
  },
  "caption": "Ngưỡng trên thanh trượt theo ADA (3,0 / 3,9 / 5,6 mmol/L) và ngưỡng thận khoảng 10 mmol/L, khác nhau giữa người với người. HbA1c ước tính bằng phương trình ADAG từ mức trung bình. Số chấm, độ đầy các thanh chỉ để minh hoạ."
}$json$::jsonb,
    now()
FROM lesson WHERE slug = 'vi-sao-duong-trong-mau-cao-lai-nguy-hiem';

UPDATE lesson l SET current_published_version_id = v.id
FROM lesson_version v
WHERE v.lesson_id = l.id AND l.slug = 'vi-sao-duong-trong-mau-cao-lai-nguy-hiem' AND v.version_no = 1;

INSERT INTO source (lesson_version_id, position, title, publisher, url)
SELECT v.id, s.position, s.title, s.publisher, s.url
FROM lesson_version v
JOIN lesson l ON l.id = v.lesson_id AND l.slug = 'vi-sao-duong-trong-mau-cao-lai-nguy-hiem' AND v.version_no = 1
CROSS JOIN (VALUES
    (1, 'Four grams of glucose (Wasserman)', 'American Journal of Physiology: Endocrinology and Metabolism (2009)', 'https://bionumbers.hms.harvard.edu/bionumber.aspx?id=106245'),
    (2, 'Diagnosis and Classification of Diabetes: Standards of Care in Diabetes 2025', 'American Diabetes Association, Diabetes Care', 'https://pmc.ncbi.nlm.nih.gov/articles/11635041'),
    (3, 'Classification of hypoglycemia (bảng 6.4, Standards of Care)', 'American Diabetes Association', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10725808/table/T6.4'),
    (4, 'Thận xử lý glucose và thuốc ức chế SGLT2 (bài tổng quan)', 'PMC', 'https://pmc.ncbi.nlm.nih.gov/articles/4669360'),
    (5, 'Glucosuria', 'StatPearls, NCBI Bookshelf', 'https://ncbi.nlm.nih.gov/books/NBK557441'),
    (6, 'Vận chuyển glucose ở thận lúc khỏe và lúc bệnh (bài tổng quan)', 'eScholarship, University of California', 'https://escholarship.org/content/qt9cw614g4/qt9cw614g4.pdf?t=rvvy9g'),
    (7, 'Hyperglycaemic crises in adults with diabetes: a consensus report', 'Diabetologia (2024)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11343900'),
    (8, 'Hyperglycemic crises: diabetic ketoacidosis and hyperglycemic hyperosmolar state', 'Endotext, NCBI Bookshelf', 'https://www.ncbi.nlm.nih.gov/books/NBK279052/'),
    (9, 'Translating the A1C assay into estimated average glucose values (Nathan và cộng sự, ADAG)', 'Diabetes Care (2008)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2742903'),
    (10, 'Interpreting A1C: principles of the A1C assay', 'NIDDK', 'https://www.niddk.nih.gov/health-information/professionals/diabetes-discoveries-practice/interpreting-a1c-principles-of-a1c-assay'),
    (11, 'The correlation of hemoglobin A1c to blood glucose (Sikaris)', 'Journal of Diabetes Science and Technology (2009)', 'https://pmc.ncbi.nlm.nih.gov/articles/2769865'),
    (12, 'Oxidative stress and diabetic complications (Giacco, Brownlee)', 'Circulation Research (2010)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2996922'),
    (13, 'Biochemistry and molecular cell biology of diabetic complications (Brownlee)', 'Nature (2001), PubMed', 'https://pubmed.ncbi.nlm.nih.gov/11742414/'),
    (14, 'The effect of intensive treatment of diabetes on the development and progression of long-term complications (DCCT)', 'New England Journal of Medicine (1993), PubMed', 'https://pubmed.ncbi.nlm.nih.gov/8366922/'),
    (15, 'Chuyển hoá glucose của não và hạ đường huyết (bài tổng quan)', 'PMC', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4735263'),
    (16, 'Hypoglycemia in diabetes', 'Endotext, NCBI Bookshelf', 'https://www.ncbi.nlm.nih.gov/books/NBK279100/')
) AS s (position, title, publisher, url);

INSERT INTO quiz_question (lesson_version_id, position, text, options_json, correct_index, explanation)
SELECT v.id, q.position, q.text, q.options::jsonb, q.correct_index, q.explanation
FROM lesson_version v
JOIN lesson l ON l.id = v.lesson_id AND l.slug = 'vi-sao-duong-trong-mau-cao-lai-nguy-hiem' AND v.version_no = 1
CROSS JOIN (VALUES
    (1, 'Vì sao người có đường huyết rất cao thường đi tiểu nhiều?',
        '["Đường vượt ngưỡng thận lọt vào nước tiểu và kéo nước theo", "Đường làm thận lọc chậm lại", "Đường làm máu sánh lại nên thận phải thải bớt máu"]',
        0, 'Thận lấy lại đường có giới hạn; quá khoảng 10 mmol/L (180 mg/dL), đường vào nước tiểu và kéo theo nước.'),
    (2, 'HbA1c cho biết điều gì?',
        '["Đường huyết trung bình khoảng 2-3 tháng qua", "Đường huyết đúng lúc lấy máu", "Lượng insulin tụy tiết ra"]',
        0, 'HbA1c là tỷ lệ hemoglobin bị đường gắn vào; hồng cầu sống khoảng 120 ngày nên nó phản ánh mức trung bình vài tháng.'),
    (3, 'Khi thiếu insulin, vì sao tế bào vẫn đói dù máu nhiều đường?',
        '["Không có insulin thì cửa GLUT4 không mở, đường không vào được tế bào", "Đường trong máu đã bị thận lọc hết", "Tế bào không dùng được glucose nữa"]',
        0, 'Đường ứ trong máu nhưng không vào tế bào; cơ thể chuyển sang đốt mỡ và sinh ketone.'),
    (4, 'Vì sao mục tiêu không phải là “đường huyết càng thấp càng tốt”?',
        '["Não cần glucose liên tục và gần như không có dự trữ", "Đường thấp làm thận lọt đường nhiều hơn", "Đường thấp làm HbA1c tăng"]',
        0, 'Dưới 3,9 mmol/L (70 mg/dL) là hạ đường huyết; não chịu ảnh hưởng trước tiên.')
) AS q (position, text, options, correct_index, explanation);
