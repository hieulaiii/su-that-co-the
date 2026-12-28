-- =====================================================================
-- V15: Bài "Vì sao tính calo không bao giờ đúng?" (cụm Năng lượng).
-- Hình tương tác kiểu mới "calorie-funnel": một phần ăn đi qua bốn bước (nhãn, trong đĩa, hấp thu,
-- còn lại sau chi phí tiêu hoá), mỗi bước một khoảng sai số; rồi cộng sai số ghi lượng ăn và ước tiêu
-- hao của cả ngày để xem "thâm hụt 400 kcal trên giấy" có chắc là thâm hụt không.
-- Hệ số trong cấu hình là minh hoạ, chọn theo bằng chứng:
--   - hạnh nhân nguyên hạt: đo được 129 kcal cho phần nhãn ghi 168-170 (Novotny 2012), hệ số hấp thu 0,72-0,80;
--   - món nhà hàng: đo trung bình cao hơn công bố 18%, có món gấp đôi (Urban 2010), hệ số 0,9-1,5;
--   - chi phí tiêu hoá đạm 20-30%, tinh bột 5-10%, chất béo 0-3% (Westerterp 2004);
--   - ghi bằng mắt: sai số cá nhân độ lệch chuẩn gần 20% ngay ở người không béo, thiếu 50% không hiếm
--     (Schoeller 1995); cân từng món hẹp hơn nhưng không bằng 0;
--   - đồng hồ đeo tay: không thiết bị nào sai dưới 20% khi đo tiêu hao (Shcherbina 2017);
--   - công thức BMR × hệ số vận động: Mifflin-St Jeor nằm trong ±10% ở khoảng 80% người không béo
--     (Frankenfield 2005), cộng thêm sai số hệ số vận động.
-- Chú thích hình ghi rõ đây là minh hoạ, không phải số đo của một người.
-- Nguồn: 5 nguồn chính (CLAUDE.md); nghiên cứu phụ ghi tên tác giả và năm ngay trong bài.
-- Lưu ý Flyway: sau thẻ $json$ luôn xuống dòng (xem V3). Trong JSON dùng ngoặc kép cong “ ” cho trích dẫn.
-- =====================================================================

INSERT INTO lesson (topic_id, slug, question, display_order)
SELECT id, 'vi-sao-tinh-calo-khong-bao-gio-dung', 'Vì sao tính calo không bao giờ đúng?', 22
FROM topic WHERE slug = 'nang-luong';

INSERT INTO lesson_context (lesson_id, context_id)
SELECT l.id, c.id FROM lesson l, life_context c
WHERE l.slug = 'vi-sao-tinh-calo-khong-bao-gio-dung' AND c.slug IN ('an-uong', 'van-dong');

INSERT INTO lesson_version (lesson_id, version_no, status, teaser, short_answer, body_json, interactive_config_json, published_at)
SELECT id, 1, 'PUBLISHED',
    'Chọn một món ăn để xem con số trên nhãn biến thành bao nhiêu năng lượng cơ thể thật sự dùng, rồi cộng sai số của cả ngày ăn và vận động.',
    'Mỗi con số trong phép tính calo đều là ước lượng. Nhãn dùng hệ số trung bình từ thế kỷ 19 và được phép lệch; nấu nướng đổi khối lượng và thêm dầu; cơ thể hấp thu tùy món, tùy cách chế biến và tùy hệ vi sinh đường ruột; tiêu hoá tự tốn một phần năng lượng; còn ghi chép lượng ăn và ước tiêu hao bằng đồng hồ hay công thức thường lệch 10-30%, có khi hơn. Các sai số cộng dồn làm một mức thâm hụt 300-500 kcal trên giấy có thể là thâm hụt, cân bằng hoặc dư. Hấp thu ở người khoẻ thường đạt khoảng 90-98% năng lượng theo nhãn với chế độ ăn hỗn hợp; mất tới một nửa chỉ gặp ở bệnh kém hấp thu. Con số calo vẫn hữu ích như bản đồ thô; tín hiệu đáng tin hơn là xu hướng cân nặng, vòng eo, sức tập và cảm giác đói qua vài tuần, rồi điều chỉnh dần.',
    $json$
[
  {
    "id": "nhan",
    "title": "Con số trên nhãn đến từ đâu",
    "paragraphs": [
      "Phần lớn nhãn dinh dưỡng tính calo bằng hệ số Atwater: 4 kcal cho mỗi gam đạm và tinh bột, 9 kcal cho mỗi gam chất béo. Atwater rút ra các hệ số này cuối thế kỷ 19 bằng cách đo năng lượng trong thức ăn rồi trừ phần mất qua phân và nước tiểu ở một nhóm nhỏ người ăn chế độ hỗn hợp. Hệ số đã gồm mức tiêu hoá trung bình, nhưng là trung bình cho mọi món.",
      "Báo cáo của FAO (2003) ghi rõ giới hạn này: hệ số giả định mỗi chất có năng lượng cố định, không đổi theo món hay theo chế độ ăn. Ngoài ra lượng đạm, béo, tinh bột trên nhãn cũng là giá trị đo hoặc tra bảng, có sai số riêng; quy định nhãn của Hoa Kỳ chấp nhận calo thực tế cao hơn nhãn tới 20%.",
      "Khi đo thật, 29 món nhà hàng “ít calo” có năng lượng trung bình cao hơn công bố 18%, một số món gấp đôi; 10 suất đông lạnh ở siêu thị cao hơn nhãn trung bình 8% (Urban 2010)."
    ]
  },
  {
    "id": "nau",
    "title": "Nấu nướng và chế biến đổi số",
    "paragraphs": [
      "Cơm chín ngậm nước nên nặng gấp khoảng hai đến ba lần gạo sống; thịt chín mất nước nên nhẹ đi. Tra số của gạo sống cho cơm chín, hay số thịt sống cho thịt chín, là lệch ngay vài chục phần trăm. Một thìa canh dầu trong chảo khoảng 120 kcal và thường không ai ghi.",
      "Cách chế biến đổi cả lượng năng lượng cơ thể lấy được. Hạnh nhân nguyên hạt nhai không hết, thành tế bào giữ lại một phần chất béo; hạt cắt nhỏ cho nhiều hơn, bơ hạt cho đúng gần bằng nhãn (nhóm Baer và Novotny, USDA). Bánh mì nguyên cám với phô mai thật tốn năng lượng tiêu hoá gần gấp đôi bánh mì trắng với phô mai chế biến, dù nhãn gần như bằng nhau (Barr 2010)."
    ]
  },
  {
    "id": "hap-thu",
    "title": "Tiêu hoá và hấp thu không bao giờ đủ 100%",
    "paragraphs": [
      "Với chế độ ăn hỗn hợp, người khoẻ hấp thu khoảng 90-98% năng lượng tính theo nhãn; phần còn lại ra theo phân. Tỉ lệ này thấp hơn ở món nhiều chất xơ, hạt nguyên, đậu, và cao hơn ở đồ tinh chế như nước ngọt, bánh trắng.",
      "Ví dụ rõ nhất là hạnh nhân: khi cho người ăn rồi đo toàn bộ phân và nước tiểu, một phần 28 g chỉ cho 129 kcal, trong khi tính theo Atwater là 168-170 kcal, tức nhãn cao hơn khoảng 32% (Novotny 2012). Óc chó thấp hơn nhãn khoảng 21%, hạt dẻ cười khoảng 5%.",
      "Hệ vi sinh đường ruột cũng góp phần: khi đổi lượng ăn, thay đổi thành phần vi khuẩn đi kèm chênh lệch khoảng 150 kcal mỗi ngày trong năng lượng thải theo phân (Jumpertz 2011).",
      "Mất tới một nửa năng lượng ăn vào không phải tình trạng của người khoẻ. Mức đó gặp trong bệnh kém hấp thu như suy tuỵ, bệnh celiac chưa điều trị, sau cắt bớt ruột, và đi kèm dấu hiệu rõ: phân mỡ, sụt cân, thiếu vi chất. Có những dấu hiệu này thì cần khám."
    ]
  },
  {
    "id": "chi-phi",
    "title": "Tiêu hoá tự tốn năng lượng",
    "paragraphs": [
      "Sau bữa ăn, cơ thể tốn năng lượng để tiêu hoá, hấp thu và cất trữ. Phần này khoảng 5-15% tổng tiêu hao mỗi ngày với chế độ ăn hỗn hợp, cao hơn khi ăn nhiều đạm: đạm tốn khoảng 20-30% năng lượng của chính nó, tinh bột 5-10%, chất béo 0-3% (Westerterp 2004).",
      "Vì vậy 100 kcal từ ức gà và 100 kcal từ dầu không để lại cùng một lượng năng lượng dùng được. Mức này còn dao động lớn giữa các lần đo trên cùng một người."
    ]
  },
  {
    "id": "ghi-chep",
    "title": "Ghi chép lượng ăn: nguồn sai số lớn nhất",
    "paragraphs": [
      "Phương pháp nước đánh dấu kép đo được tổng tiêu hao thật trong vài tuần, nên có thể dùng để kiểm tra lượng ăn tự ghi. Kết quả nhất quán: người ta thường ghi thiếu, thiếu 50% ở từng người không hiếm, và ngay ở người không béo sai số cá nhân cũng có độ lệch chuẩn gần 20% (Schoeller 1995).",
      "Một nghiên cứu nổi tiếng theo dõi những người béo phì nói rằng ăn dưới 1.200 kcal mà không giảm cân. Đo bằng máy, chuyển hoá của họ bình thường; họ ghi thiếu lượng ăn trung bình 47% và ghi thừa vận động 51% (Lichtman 1992). Sai lệch kiểu này phần lớn là vô tình: quên món ăn vặt, đồ uống, dầu nấu, và ước khẩu phần nhỏ hơn thật."
    ]
  },
  {
    "id": "tieu-hao",
    "title": "Tiêu hao còn khó đo hơn",
    "paragraphs": [
      "Đồng hồ đeo tay đo nhịp tim khá chuẩn nhưng ước tiêu hao kém: thử bảy thiết bị trên 60 người, không thiết bị nào sai dưới 20%; thiết bị tốt nhất sai trung bình 27%, kém nhất 93% (Shcherbina 2017). Sai số lớn hơn khi đi bộ, ở nam giới, người BMI cao và da sẫm màu.",
      "Công thức tính chuyển hoá cơ bản tốt nhất (Mifflin-St Jeor) nằm trong ±10% ở khoảng 80% người không béo (Frankenfield 2005), rồi còn nhân với một hệ số vận động do người dùng tự chọn.",
      "Tiêu hao cũng không đứng yên. Khi ăn ít đi và giảm cân, cơ thể tiêu hao ít hơn mức dự đoán từ khối lượng mới, một phần qua vận động tự phát như đứng, đi lại, cựa quậy (Leibel 1995). Phép tính dùng một con số tiêu hao cố định nên lệch dần theo thời gian."
    ]
  },
  {
    "id": "dung-the-nao",
    "title": "Vậy con số calo dùng để làm gì",
    "paragraphs": [
      "Con số calo vẫn hữu ích như bản đồ thô: so sánh món này với món kia, nhận ra đồ uống và đồ ăn vặt chiếm bao nhiêu, ước một khẩu phần hợp lý. Điều nó không làm được là cho biết chính xác tới vài trăm kcal mỗi ngày.",
      "Tín hiệu đáng tin hơn là kết quả cơ thể thể hiện: cân nặng trung bình theo tuần (cân một ngày dao động 1-2 kg vì nước và thức ăn trong ruột), vòng eo, sức tập, giấc ngủ và cảm giác đói. Theo dõi vài tuần rồi điều chỉnh từng bước nhỏ, cơ thể tự “tính” phần sai số mà không cần biết nó đến từ đâu.",
      "Một số trường hợp vẫn cần đo kỹ: vận động viên thi đấu theo hạng cân, chế độ ăn điều trị theo chỉ định bác sĩ hoặc chuyên gia dinh dưỡng."
    ]
  },
  {
    "id": "tom-tat",
    "title": "Tóm tắt",
    "bullets": [
      "Nhãn dùng hệ số trung bình và được phép lệch; món nhà hàng đo thật trung bình cao hơn công bố 18%.",
      "Nấu nướng đổi khối lượng và thêm dầu; chế biến đổi lượng năng lượng cơ thể lấy được.",
      "Người khoẻ hấp thu khoảng 90-98% năng lượng theo nhãn; hạt nguyên thấp hơn rõ; mất một nửa là dấu hiệu bệnh.",
      "Đạm tốn 20-30% năng lượng để tiêu hoá, chất béo gần như không.",
      "Ghi chép lượng ăn và đồng hồ đo tiêu hao thường lệch 20% trở lên.",
      "Dùng xu hướng cân nặng, vòng eo, sức tập qua vài tuần để điều chỉnh."
    ]
  }
]$json$::jsonb,
    $json$
{
  "type": "calorie-funnel",
  "title": "Từ nhãn tới năng lượng cơ thể dùng",
  "meals": [
    {
      "id": "hanh-nhan",
      "label": "Hạnh nhân nguyên hạt, 28 g",
      "labelKcal": 170,
      "protein": 0.14, "carb": 0.15, "fat": 0.71,
      "content": [0.95, 1.05],
      "absorb": [0.72, 0.8],
      "note": "Nhãn gần đúng lượng năng lượng có trong hạt, nhưng nhai không vỡ hết thành tế bào nên khoảng một phần tư chất béo ra theo phân (Novotny 2012)."
    },
    {
      "id": "com",
      "label": "Một bát cơm, tra bảng",
      "labelKcal": 200,
      "protein": 0.08, "carb": 0.9, "fat": 0.02,
      "content": [0.8, 1.25],
      "absorb": [0.95, 1.0],
      "note": "Cơm trắng hấp thu gần hết. Sai số chính nằm ở bát to hay nhỏ, cơm khô hay nhão, và tra nhầm số gạo sống."
    },
    {
      "id": "uc-ga",
      "label": "Ức gà áp chảo, ước bằng mắt",
      "labelKcal": 250,
      "protein": 0.75, "carb": 0, "fat": 0.25,
      "content": [0.8, 1.35],
      "absorb": [0.95, 1.0],
      "note": "Ước khẩu phần bằng mắt và dầu trong chảo làm khoảng đầu rộng; đạm lại tốn nhiều năng lượng để tiêu hoá nên khoảng cuối thấp hơn hẳn nhãn."
    },
    {
      "id": "nha-hang",
      "label": "Một món nhà hàng, theo thực đơn",
      "labelKcal": 500,
      "protein": 0.2, "carb": 0.5, "fat": 0.3,
      "content": [0.9, 1.5],
      "absorb": [0.95, 1.0],
      "note": "Đo thật, món nhà hàng trung bình cao hơn công bố 18%, có món gấp đôi (Urban 2010). Khẩu phần thực tế và dầu mỡ thay đổi theo bếp."
    }
  ],
  "tef": { "protein": [0.2, 0.3], "carb": [0.05, 0.1], "fat": [0, 0.03] },
  "stages": [
    { "id": "label", "label": "Trên nhãn", "hint": "con số bạn nhập vào ứng dụng." },
    { "id": "content", "label": "Trong đĩa", "hint": "năng lượng thật trong phần ăn: sai số nhãn, khẩu phần, cách nấu, dầu." },
    { "id": "absorbed", "label": "Hấp thu", "hint": "phần ruột lấy được; hạt nguyên, chất xơ làm phần này thấp hơn nhãn." },
    { "id": "net", "label": "Còn dùng", "hint": "sau khi trừ năng lượng tốn để tiêu hoá, nhiều nhất với đạm." }
  ],
  "day": {
    "intake": 2000,
    "burn": 2400,
    "methods": [
      { "id": "uoc-mat", "label": "Ước bằng mắt, tra ứng dụng", "factor": [0.9, 1.35] },
      { "id": "can", "label": "Cân từng món, ghi ngay", "factor": [0.95, 1.1] }
    ],
    "burnSources": [
      { "id": "dong-ho", "label": "Đồng hồ đeo tay", "factor": [0.75, 1.25] },
      { "id": "cong-thuc", "label": "Công thức BMR × hệ số vận động", "factor": [0.9, 1.1] },
      { "id": "phong-lab", "label": "Đo trong phòng thí nghiệm", "factor": [0.97, 1.03] }
    ],
    "verdicts": {
      "uncertain": { "title": "Không biết là thâm hụt hay dư", "text": "Khoảng sai số vắt qua số 0: cùng một sổ ghi chép có thể là giảm cân, giữ cân hoặc tăng cân. Chỉ cân nặng và vòng eo qua vài tuần mới cho biết đó là trường hợp nào." },
      "deficit": { "title": "Chắc chắn thâm hụt", "text": "Khi sai số đủ nhỏ, cả khoảng nằm bên thâm hụt. Mức đo này thường chỉ có trong phòng thí nghiệm, nhưng cơ thể vẫn có thể giảm tiêu hao dần khi ăn ít lâu ngày." },
      "surplus": { "title": "Chắc chắn dư", "text": "Cả khoảng nằm bên dư: năng lượng ăn vào vượt tiêu hao." }
    }
  },
  "caption": "Hình minh hoạ: hệ số sai số chọn theo các nghiên cứu trong bài, không phải số đo của một người hay một món cụ thể."
}
$json$::jsonb,
    now()
FROM lesson WHERE slug = 'vi-sao-tinh-calo-khong-bao-gio-dung';

UPDATE lesson l SET current_published_version_id = v.id
FROM lesson_version v
WHERE v.lesson_id = l.id AND l.slug = 'vi-sao-tinh-calo-khong-bao-gio-dung' AND v.version_no = 1;

INSERT INTO source (lesson_version_id, position, title, publisher, url)
SELECT v.id, s.position, s.title, s.publisher, s.url
FROM lesson_version v
JOIN lesson l ON l.id = v.lesson_id AND l.slug = 'vi-sao-tinh-calo-khong-bao-gio-dung' AND v.version_no = 1
CROSS JOIN (VALUES
    (1, 'Food energy: methods of analysis and conversion factors (FAO Food and Nutrition Paper 77)', 'FAO, Tổ chức Lương thực và Nông nghiệp Liên Hợp Quốc (2003)', 'https://www.fao.org/4/y5022e/y5022e00.htm'),
    (2, 'Discrepancy between the Atwater factor predicted and empirically measured energy values of almonds in human diets', 'The American Journal of Clinical Nutrition (2012), Novotny và cộng sự', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3396444/'),
    (3, 'The accuracy of stated energy contents of reduced-energy, commercially prepared foods', 'Journal of the American Dietetic Association (2010), Urban và cộng sự', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2838242/'),
    (4, 'Discrepancy between self-reported and actual caloric intake and exercise in obese subjects', 'New England Journal of Medicine (1992), Lichtman và cộng sự', 'https://pubmed.ncbi.nlm.nih.gov/1454084/'),
    (5, 'Accuracy in Wrist-Worn, Sensor-Based Measurements of Heart Rate and Energy Expenditure in a Diverse Cohort', 'Journal of Personalized Medicine (2017), Shcherbina và cộng sự', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5491979/')
) AS s (position, title, publisher, url);

INSERT INTO quiz_question (lesson_version_id, position, text, options_json, correct_index, explanation)
SELECT v.id, q.position, q.text, q.options::jsonb, q.correct_index, q.explanation
FROM lesson_version v
JOIN lesson l ON l.id = v.lesson_id AND l.slug = 'vi-sao-tinh-calo-khong-bao-gio-dung' AND v.version_no = 1
CROSS JOIN (VALUES
    (1, 'Một phần hạnh nhân nguyên hạt ghi 170 kcal. Khi đo thật, cơ thể lấy được khoảng bao nhiêu?',
        '["Đúng 170 kcal", "Khoảng 130 kcal", "Khoảng 85 kcal"]',
        1, 'Novotny 2012 đo được 129 kcal: thành tế bào hạt giữ lại một phần chất béo.'),
    (2, 'Người khoẻ ăn chế độ hỗn hợp hấp thu khoảng bao nhiêu năng lượng theo nhãn?',
        '["Khoảng 50%", "Luôn đúng 100%", "Khoảng 90-98%"]',
        2, 'Mất tới một nửa chỉ gặp trong bệnh kém hấp thu, kèm dấu hiệu như phân mỡ, sụt cân.'),
    (3, '100 kcal từ chất nào để lại ít năng lượng dùng được nhất sau tiêu hoá?',
        '["Chất béo", "Đạm", "Tinh bột"]',
        1, 'Đạm tốn khoảng 20-30% năng lượng của chính nó để tiêu hoá, chất béo 0-3%.'),
    (4, 'Cách nào cho biết đáng tin nhất bạn đang thâm hụt hay dư năng lượng?',
        '["Xu hướng cân nặng trung bình tuần và vòng eo qua vài tuần", "Số calo đồng hồ báo trong ngày", "Tổng calo ghi trong ứng dụng"]',
        0, 'Ghi chép và đồng hồ thường lệch 20% trở lên; cơ thể thể hiện kết quả thật qua xu hướng.')
) AS q (position, text, options, correct_index, explanation);
