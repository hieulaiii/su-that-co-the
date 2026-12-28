-- =====================================================================
-- V14: Bài "Cholesterol gây bệnh tim mạch như thế nào?" (cụm Tim và tuần hoàn).
-- Hình tương tác kiểu mới "ldl-lifetime": gánh nặng LDL tích luỹ theo năm (giống "bao-năm" của thuốc
-- lá, Ference 2024), mặt cắt động mạch dày mảng xơ vữa theo tuổi.
-- Số trong cấu hình là minh hoạ, chọn để hình dạng khớp với bằng chứng định tính:
--   - LDL nền 2,0 / 3,0 / 6,0 mmol/L cho gen thấp / trung bình / tăng cholesterol gia đình (FH: LDL người
--     lớn thường > 4,9 mmol/L);
--   - ngưỡng 225 mmol/L × năm để người trung bình chạm ở khoảng 75 tuổi, người FH không điều trị ở khoảng
--     38 tuổi (CDC: 50% nam FH không điều trị bị nhồi máu trước 50 tuổi), người gen thấp không chạm
--     (Cohen 2006: LDL thấp hơn 28%, bệnh mạch vành giảm 88%);
--   - statin nhân LDL 0,55 (giảm khoảng một nửa); trứng tác động nhỏ, mỡ bão hoà lớn hơn.
-- Chú thích hình ghi rõ đây là minh hoạ, không phải dự đoán cho một người.
-- Nguồn: 5 nguồn chính (CLAUDE.md); nghiên cứu phụ ghi tên tác giả và năm ngay trong bài.
-- Lưu ý Flyway: sau thẻ $json$ luôn xuống dòng (xem V3). Trong JSON dùng ngoặc kép cong “ ” cho trích dẫn.
-- =====================================================================

INSERT INTO lesson (topic_id, slug, question, display_order)
SELECT id, 'cholesterol-gay-benh-tim-mach-nhu-the-nao', 'Cholesterol gây bệnh tim mạch như thế nào?', 21
FROM topic WHERE slug = 'tim-mach';

INSERT INTO lesson_context (lesson_id, context_id)
SELECT l.id, c.id FROM lesson l, life_context c
WHERE l.slug = 'cholesterol-gay-benh-tim-mach-nhu-the-nao' AND c.slug = 'an-uong';

INSERT INTO lesson_version (lesson_id, version_no, status, teaser, short_answer, body_json, interactive_config_json, published_at)
SELECT id, 1, 'PUBLISHED',
    'Chọn gen, món ăn, thuốc lá, huyết áp và thời điểm dùng thuốc, rồi kéo tuổi để xem mảng xơ vữa dày lên trong động mạch và khi nào chạm vùng nguy cơ.',
    'Cholesterol là chất cơ thể không thể thiếu: nó làm màng tế bào, hormone, vitamin D và dịch mật, và gan tự điều chỉnh lượng tổng hợp theo lượng ăn vào. Bệnh tim mạch do xơ vữa bắt đầu khi các hạt LDL (xe chở cholesterol) chui vào thành động mạch và bị giữ lại; chính các hạt bị giữ lại khởi động phản ứng viêm, dần thành mảng xơ vữa. Thuốc lá, huyết áp cao, tiểu đường làm quá trình nhanh hơn. Bằng chứng từ gen, các nghiên cứu theo dõi hàng triệu người và thử nghiệm thuốc cho thấy LDL là nguyên nhân, và tác hại cộng dồn theo năm, nên giữ LDL thấp từ sớm có lợi cả với người khoẻ. Trong ăn uống, mỡ bão hoà làm tăng LDL rõ hơn trứng.',
    $json$
[
  {
    "id": "quan-trong",
    "title": "Cholesterol quan trọng thật, và cơ thể tự điều chỉnh",
    "paragraphs": [
      "Cholesterol là thành phần của màng mọi tế bào, là nguyên liệu làm hormone sinh dục, cortisol, vitamin D và dịch mật. Phần lớn cholesterol trong cơ thể do gan và các tế bào tự tổng hợp, không phải từ thức ăn.",
      "Gan có cơ chế phản hồi: ăn nhiều cholesterol thì gan tự tổng hợp ít đi, ăn ít thì tổng hợp nhiều lên. Thí nghiệm cho người ăn 3 mức cholesterol khác nhau thấy tổng hợp có giảm, dù chỉ ở mức vừa phải (1996)."
    ]
  },
  {
    "id": "xe-cho",
    "title": "LDL là xe chở, vấn đề là xe đậu lại trong thành mạch",
    "paragraphs": [
      "Cholesterol không tan trong máu nên phải đi trên các hạt chở. LDL là loại hạt chở cholesterol từ gan đi khắp nơi; “mỡ máu cao” thường là nói LDL cao. Các hạt này liên tục chui qua lớp tế bào lót lòng mạch rồi ra lại.",
      "Giả thuyết được ủng hộ nhiều nhất hiện nay gọi là “đáp ứng với sự giữ lại” (Williams và Tabas 1995): hạt LDL dính vào chất nền trong thành mạch và bị giữ lại, bị oxy hoá, rồi chính các hạt bị giữ lại này kích hoạt phản ứng viêm. Đại thực bào kéo tới ăn chúng, phình thành tế bào bọt, chồng lên nhau thành mảng xơ vữa.",
      "Viêm có vai trò thật và làm bệnh nặng thêm: thuốc chống viêm canakinumab giảm khoảng 15% biến cố tim mạch mà không đổi LDL (CANTOS 2017). Thuốc lá, huyết áp cao, tiểu đường làm thành mạch dễ giữ LDL và dễ viêm hơn. Theo giả thuyết này, viêm là phản ứng với LDL bị giữ lại, nên không có LDL bị giữ lại thì không hình thành mảng xơ vữa."
    ]
  },
  {
    "id": "bang-chung",
    "title": "Vì sao các nhà khoa học chắc LDL là nguyên nhân",
    "bullets": [
      "Hơn 200 nghiên cứu, hơn 2 triệu người, hơn 150.000 biến cố tim mạch: đồng thuận của Hội Xơ vữa động mạch châu Âu (2017) kết luận LDL gây bệnh tim mạch do xơ vữa.",
      "Thí nghiệm tự nhiên của gen: người tăng cholesterol gia đình (khoảng 1/311 người) có LDL cao từ lúc sinh; không điều trị thì khoảng 50% nam bị nhồi máu trước 50 tuổi.",
      "Chiều ngược lại: người mang biến thể gen PCSK9 có LDL thấp hơn khoảng 28% suốt đời và ít bệnh mạch vành hơn khoảng 88% (Cohen 2006).",
      "Thử nghiệm thuốc: cứ giảm 1 mmol/L LDL thì biến cố tim mạch lớn giảm khoảng 22%, ở mọi nhóm người."
    ],
    "paragraphs": [
      "Cơ chế tự điều chỉnh của gan nhắm vào nhu cầu của tế bào, không nhắm vào việc giữ thành mạch an toàn. Người tăng cholesterol gia đình vẫn có cơ chế này, nhưng LDL vẫn cao suốt đời vì thụ thể LDL ở gan hoạt động kém."
    ]
  },
  {
    "id": "cong-don",
    "title": "Tác hại cộng dồn theo năm",
    "paragraphs": [
      "Mảng xơ vữa lớn dần âm thầm qua nhiều thập kỷ. Các nhà nghiên cứu ví lượng LDL tích luỹ như “bao-năm” của thuốc lá: điều quyết định là mức LDL nhân với số năm (Ference 2024). Trẻ em tăng cholesterol gia đình đã có thể thấy tổn thương động mạch từ khoảng 10 tuổi.",
      "Cùng một lượng tích luỹ, tích ở tuổi trẻ còn nguy hiểm hơn tích ở tuổi già (Domanski 2020). Vì vậy giữ LDL thấp sớm và lâu dài có lợi hơn hạ thật mạnh khi đã có bệnh."
    ]
  },
  {
    "id": "trung-va-mo",
    "title": "Trứng và thịt mỡ: cái nào đáng lo hơn?",
    "paragraphs": [
      "Trứng: một quả trứng lớn có khoảng 200 mg cholesterol, nhưng ăn cholesterol chỉ làm LDL tăng ít ở đa số người nhờ cơ chế phản hồi của gan. Theo Hội Tim mạch Hoa Kỳ (AHA 2019), người khoẻ có thể ăn một quả trứng mỗi ngày trong chế độ ăn lành mạnh; người lớn tuổi khoẻ mạnh tới hai quả.",
      "Mỡ bão hoà (mỡ và da động vật, đồ chiên, dầu dừa, dầu cọ) làm tăng LDL rõ hơn. Các thử nghiệm thay mỡ bão hoà bằng dầu thực vật nhiều chất béo không bão hoà giảm bệnh tim mạch khoảng 30%, tương đương statin (AHA 2017). Thay bằng đường và tinh bột tinh chế thì không có lợi.",
      "Ngoại lệ: người tăng cholesterol gia đình, người hấp thu cholesterol nhiều bất thường, hoặc người đã có LDL cao nên hạn chế cả cholesterol trong thức ăn."
    ]
  },
  {
    "id": "nguoi-khoe",
    "title": "Người khoẻ có cần quan tâm không?",
    "paragraphs": [
      "Có. Mảng xơ vữa hình thành âm thầm hàng chục năm trước khi có triệu chứng, nên đợi có bệnh mới điều chỉnh thì phần đã tích luỹ không lấy lại được. Không phải ai cũng cần thuốc: bác sĩ dựa vào LDL, tuổi, huyết áp, đường huyết, thuốc lá và tiền sử gia đình để ước tính nguy cơ. Điều ai cũng nên làm là ăn ít mỡ bão hoà, không hút thuốc, giữ huyết áp và đường huyết ổn, và xét nghiệm mỡ máu định kỳ, sớm hơn nếu gia đình có người bị tim mạch trẻ."
    ]
  },
  {
    "id": "thap-qua",
    "title": "LDL thấp quá có hại không?",
    "paragraphs": [
      "Tế bào tự tổng hợp phần lớn cholesterol mình cần, não gần như tự túc hoàn toàn. Trong thử nghiệm FOURIER, LDL hạ xuống trung vị khoảng 0,8 mmol/L mà không thấy tăng tác dụng phụ, kể cả ung thư hay trí nhớ. Có những người thiếu hẳn gen PCSK9 với LDL chỉ khoảng 0,4 mmol/L mà vẫn khoẻ mạnh, sinh con bình thường."
    ]
  },
  {
    "id": "tom-tat",
    "title": "Tóm tắt",
    "bullets": [
      "Cholesterol cần thiết cho cơ thể; gan tự điều chỉnh lượng tổng hợp theo lượng ăn vào.",
      "Xơ vữa bắt đầu khi LDL bị giữ lại trong thành mạch; viêm đi sau và làm bệnh nặng thêm.",
      "LDL là nguyên nhân: bằng chứng từ gen, hơn 2 triệu người theo dõi và thử nghiệm thuốc.",
      "Tác hại cộng dồn theo năm, nên người khoẻ cũng nên giữ LDL thấp từ sớm.",
      "Trứng ảnh hưởng ít ở đa số người; mỡ bão hoà mới là thứ nên thay bằng dầu thực vật, cá, hạt."
    ]
  }
]$json$::jsonb,
    $json$
{
  "type": "ldl-lifetime",
  "title": "LDL cả đời",
  "ages": { "min": 20, "max": 80, "start": 50 },
  "threshold": 225,
  "bases": [
    { "id": "thap", "label": "Thấp (như người mang biến thể PCSK9)", "ldl": 2.0 },
    { "id": "trung-binh", "label": "Trung bình", "ldl": 3.0 },
    { "id": "fh", "label": "Tăng cholesterol gia đình", "ldl": 6.0 }
  ],
  "foods": [
    { "id": "mo-bao-hoa", "label": "Nhiều mỡ bão hoà (mỡ, da, đồ chiên, dầu dừa)", "ldl": 0.4 },
    { "id": "trung", "label": "1-2 quả trứng mỗi ngày", "ldl": 0.1, "note": "Trứng làm LDL tăng ít ở đa số người; AHA 2019: người khoẻ ăn 1 quả mỗi ngày được." },
    { "id": "dau-thuc-vat", "label": "Thay mỡ bằng dầu thực vật, cá, hạt", "ldl": -0.3 }
  ],
  "risks": [
    { "id": "thuoc-la", "label": "Hút thuốc", "factor": 1.3 },
    { "id": "huyet-ap", "label": "Huyết áp cao", "factor": 1.25 },
    { "id": "tieu-duong", "label": "Tiểu đường", "factor": 1.25 }
  ],
  "treatments": [
    { "id": "none", "label": "Không dùng", "how": "Không dùng thuốc hạ LDL.", "factor": 1 },
    { "id": "tu-60", "label": "Statin từ 60 tuổi", "how": "Statin làm gan tổng hợp ít cholesterol hơn, gan tăng thụ thể kéo LDL ra khỏi máu; LDL giảm khoảng một nửa. Bắt đầu muộn: phần đã tích luỹ vẫn còn.", "fromAge": 60, "factor": 0.55 },
    { "id": "tu-40", "label": "Statin từ 40 tuổi", "how": "Cùng thuốc, bắt đầu sớm hơn 20 năm: đường tích luỹ thoải ra sớm hơn.", "fromAge": 40, "factor": 0.55 },
    { "id": "tu-20", "label": "Statin từ 20 tuổi", "how": "Thường chỉ dành cho người tăng cholesterol gia đình (trẻ em có thể bắt đầu từ 8-10 tuổi). Người khác không cần thuốc sớm như vậy.", "fromAge": 20, "factor": 0.55 }
  ],
  "verdicts": {
    "early": { "title": "Mảng còn mỏng", "text": "LDL đã bắt đầu được giữ lại trong thành mạch nhưng mảng còn nhỏ, thường chưa có triệu chứng. Đây là lúc thay đổi có lợi nhất." },
    "growing": { "title": "Mảng đang dày lên", "text": "Mảng xơ vữa lớn dần mà không đau. Viêm trong mảng có thể làm nó mất ổn định; giảm LDL lúc này làm mảng chậm lớn và ổn định hơn." },
    "risk": { "title": "Vùng dễ có biến cố", "text": "Mảng đủ lớn để có thể nứt vỡ, tạo cục máu đông gây nhồi máu cơ tim hoặc đột quỵ. Hạ LDL và kiểm soát các yếu tố nguy cơ vẫn giảm biến cố, nhưng phần đã tích luỹ không biến mất." }
  },
  "crossText": "Đường tích luỹ chạm vùng dễ có biến cố ở khoảng {age} tuổi.",
  "noCrossText": "Đường tích luỹ chưa chạm vùng dễ có biến cố trước 80 tuổi.",
  "caption": "Mức LDL, ngưỡng và tác động từng yếu tố là minh hoạ để so sánh hình dạng, không phải dự đoán nguy cơ của một người. Hình dạng dựa trên bằng chứng: LDL là nguyên nhân, tác hại cộng dồn theo năm, hạ sớm có lợi hơn hạ muộn."
}$json$::jsonb,
    now()
FROM lesson WHERE slug = 'cholesterol-gay-benh-tim-mach-nhu-the-nao';

UPDATE lesson l SET current_published_version_id = v.id
FROM lesson_version v
WHERE v.lesson_id = l.id AND l.slug = 'cholesterol-gay-benh-tim-mach-nhu-the-nao' AND v.version_no = 1;

INSERT INTO source (lesson_version_id, position, title, publisher, url)
SELECT v.id, s.position, s.title, s.publisher, s.url
FROM lesson_version v
JOIN lesson l ON l.id = v.lesson_id AND l.slug = 'cholesterol-gay-benh-tim-mach-nhu-the-nao' AND v.version_no = 1
CROSS JOIN (VALUES
    (1, 'Low-density lipoproteins cause atherosclerotic cardiovascular disease: a consensus statement from the European Atherosclerosis Society Consensus Panel (Ference và cộng sự)', 'European Heart Journal (2017)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5837225/'),
    (2, 'Efficacy and safety of more intensive lowering of LDL cholesterol: a meta-analysis of data from 170 000 participants in 26 randomised trials', 'The Lancet (2010), Cholesterol Treatment Trialists', 'https://pubmed.ncbi.nlm.nih.gov/21067804/'),
    (3, 'Dietary Fats and Cardiovascular Disease: A Presidential Advisory From the American Heart Association', 'Circulation (2017), PubMed', 'https://pubmed.ncbi.nlm.nih.gov/28620111/'),
    (4, 'Dietary Cholesterol and Cardiovascular Risk: A Science Advisory (Top Things to Know)', 'American Heart Association (2019)', 'https://professional.heart.org/en/science-news/dietary-cholesterol-and-cardiovascular-risk/top-things-to-know'),
    (5, 'About Familial Hypercholesterolemia', 'CDC, Trung tâm Kiểm soát và Phòng ngừa Dịch bệnh Hoa Kỳ', 'https://www.cdc.gov/heart-disease-family-history/about/about-familial-hypercholesterolemia.html')
) AS s (position, title, publisher, url);

INSERT INTO quiz_question (lesson_version_id, position, text, options_json, correct_index, explanation)
SELECT v.id, q.position, q.text, q.options::jsonb, q.correct_index, q.explanation
FROM lesson_version v
JOIN lesson l ON l.id = v.lesson_id AND l.slug = 'cholesterol-gay-benh-tim-mach-nhu-the-nao' AND v.version_no = 1
CROSS JOIN (VALUES
    (1, 'Theo giả thuyết được ủng hộ nhiều nhất, bước khởi đầu của xơ vữa là gì?',
        '["Hạt LDL bị giữ lại trong thành mạch, rồi kích hoạt viêm", "Thành mạch vôi hoá trước, rồi LDL mới bám vào", "Ăn trứng làm tắc mạch ngay"]',
        0, 'LDL bị giữ lại trong thành mạch trước; phản ứng viêm đến sau và làm mảng lớn thêm.'),
    (2, 'Người mang biến thể gen PCSK9 làm LDL thấp hơn khoảng 28% suốt đời thì sao?',
        '["Ít bệnh mạch vành hơn khoảng 88%", "Nhiều bệnh tim hơn", "Không khác gì"]',
        0, 'Đây là “thí nghiệm tự nhiên” cho thấy LDL thấp suốt đời bảo vệ tim mạch (Cohen 2006).'),
    (3, 'Thứ nào trong ăn uống làm tăng LDL rõ hơn ở đa số người?',
        '["Mỡ bão hoà", "Một quả trứng mỗi ngày", "Dầu thực vật"]',
        0, 'Trứng ảnh hưởng ít nhờ phản hồi của gan; thay mỡ bão hoà bằng dầu thực vật giảm bệnh tim khoảng 30%.'),
    (4, 'Vì sao giữ LDL thấp từ sớm có lợi hơn hạ muộn?',
        '["Tác hại cộng dồn theo số năm tiếp xúc", "Vì thuốc chỉ tác dụng ở người trẻ", "Vì cholesterol chỉ có hại khi về già"]',
        0, 'Gánh nặng LDL giống “bao-năm” của thuốc lá: mức LDL nhân với số năm.')
) AS q (position, text, options, correct_index, explanation);
