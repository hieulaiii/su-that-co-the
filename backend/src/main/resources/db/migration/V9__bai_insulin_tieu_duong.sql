-- =====================================================================
-- V9: Bài "Vì sao người béo lẫn người gầy đều có thể bị tiểu đường?" (cụm Năng lượng).
-- Trả lời chuỗi câu hỏi: insulin có gây tiểu đường không, người khỏe khác típ 1/típ 2 ra sao, insulin
-- sau bữa ăn tăng thế nào, theo tuổi (trẻ em, dậy thì, trung niên), tụy có yếu dần không, mất độ nhạy
-- insulin thực chất là gì.
-- Mô hình tương tác kiểu mới "insulin-map": MỘT mô hình (độ nhạy × lượng insulin tiết ra, khái niệm
-- disposition index của Kahn) điều khiển cả ba hình: bản đồ bù trừ, tế bào cơ, đường cong sau bữa ăn.
-- Mọi giá trị là vị trí TƯƠNG ĐỐI để minh hoạ hình dạng, không phải số đo. Hai con số duy nhất được
-- nêu trong bài (dậy thì: độ nhạy giảm khoảng một nửa, insulin tăng khoảng gấp đôi; lúc chẩn đoán típ 2:
-- chức năng tế bào beta còn khoảng một nửa) đều có nguồn bên dưới.
-- Lưu ý Flyway: sau thẻ $json$ luôn xuống dòng (xem V3). Trong JSON dùng ngoặc kép cong “ ” cho trích dẫn.
-- =====================================================================

INSERT INTO lesson (topic_id, slug, question, display_order)
SELECT id, 'vi-sao-nguoi-beo-lan-nguoi-gay-deu-bi-tieu-duong', 'Vì sao người béo lẫn người gầy đều có thể bị tiểu đường?', 16
FROM topic WHERE slug = 'nang-luong';

INSERT INTO lesson_context (lesson_id, context_id)
SELECT l.id, c.id FROM lesson l, life_context c
WHERE l.slug = 'vi-sao-nguoi-beo-lan-nguoi-gay-deu-bi-tieu-duong' AND c.slug = 'an-uong';

INSERT INTO lesson_version (lesson_id, version_no, status, teaser, short_answer, body_json, interactive_config_json, published_at)
SELECT id, 1, 'PUBLISHED',
    'Một bản đồ, ba hình: xem tụy bù trừ thế nào từ tuổi dậy thì tới trung niên, vì sao có người béo vẫn ổn còn người gầy lại mắc bệnh.',
    'Đường huyết chỉ tăng khi lượng insulin tụy tiết ra không còn bù kịp cho độ nhạy insulin của cơ thể. Người béo thường mất độ nhạy nhiều nhưng tụy bù mạnh, nên có thể ổn nhiều năm rồi mới vỡ. Người gầy, nhất là người châu Á, có thể mắc vì tế bào beta vốn bù kém hơn, dù độ nhạy giảm ít. Típ 1 là chuyện khác hẳn: miễn dịch phá huỷ tế bào beta nên gần như không còn insulin. Bản thân insulin sau bữa ăn không gây tiểu đường; điều đang được tranh luận là insulin cao kéo dài cùng thừa năng lượng có góp phần làm mất độ nhạy hay không.',
    $json$
[
  {
    "id": "sau-bua-an",
    "title": "Insulin tăng thế nào sau một bữa ăn",
    "paragraphs": [
      "Khi đường huyết tăng, tế bào beta trong tụy tiết insulin theo hai pha: một đợt rất nhanh nhưng chỉ kéo dài vài phút (pha sớm), tiếp theo là một đợt chậm hơn kéo dài theo bữa ăn (pha muộn). Pha sớm báo cho gan ngừng nhả đường và chuẩn bị cho cơ nhận đường, nên đường huyết sau ăn không vọt lên quá cao.",
      "Mất pha sớm là một trong những dấu hiệu đến sớm nhất khi tế bào beta bắt đầu yếu: gặp ở tiền tiểu đường và giai đoạn đầu típ 2. Thí nghiệm cắt riêng pha sớm ở người khỏe cũng đủ làm đường huyết sau ăn tăng quá mức. Trong mô hình, chọn “Tiền tiểu đường” để thấy đỉnh nhọn ban đầu biến mất và đường cong insulin dồn muộn về sau."
    ]
  },
  {
    "id": "do-nhay",
    "title": "Insulin, độ nhạy và GLUT4: ba thứ khác nhau",
    "paragraphs": [
      "Đường không tự đi vào tế bào cơ được; nó cần một cánh cửa tên là GLUT4. Lúc đói, phần lớn GLUT4 nằm cất trong kho bên trong tế bào. Sau bữa ăn, tụy tiết insulin; insulin gắn vào thụ thể trên màng tế bào, một chuỗi tín hiệu chạy vào bên trong, và chính tín hiệu đó đưa GLUT4 từ kho lên màng. Có GLUT4 trên màng thì đường mới vào được.",
      "Vậy có ba thứ: insulin là việc của tụy (tiết bao nhiêu), GLUT4 là cánh cửa của tế bào, còn độ nhạy là chuỗi tín hiệu từ thụ thể tới kho chạy tốt đến đâu, tức mỗi phân tử insulin kéo được bao nhiêu cửa lên màng. Số cửa mở xấp xỉ bằng lượng insulin nhân với độ nhạy: độ nhạy giảm một nửa thì tụy phải tiết gấp đôi để mở đủ cửa.",
      "Ở người kháng insulin, chỗ hỏng thường nằm ở chuỗi tín hiệu chứ không ở số cửa: nhiều nghiên cứu thấy lượng GLUT4 trong cơ người típ 2 gần như bình thường nhưng insulin không đưa được chúng lên màng. Một số nghiên cứu khác thấy GLUT4 trong cơ giảm khoảng 30% ở người kháng insulin nặng; còn ở mô mỡ, GLUT4 giảm rõ. Thủ phạm hay được nhắc tới là mỡ tích sai chỗ: khi mô mỡ dưới da không chứa thêm được, mỡ tràn vào gan và cơ, và một số sản phẩm của nó (diacylglycerol, ceramide) chặn chuỗi tín hiệu insulin."
    ]
  },
  {
    "id": "van-dong",
    "title": "Vận động mở cửa bằng một đường khác",
    "paragraphs": [
      "Insulin và co cơ là hai tác nhân chính đưa GLUT4 lên màng tế bào cơ, và co cơ đi bằng đường riêng (qua các enzyme như AMPK), không cần insulin. Vì vậy khi đang vận động, cơ vẫn lấy đường từ máu tốt ở cả người khỏe lẫn người tiểu đường típ 2, dù đường insulin của họ đang nghẽn. Bật “Đang vận động” trong hình để thấy các cửa màu xanh lá đi lên theo đường này.",
      "Tác dụng kéo dài sau buổi tập: trong khoảng hai giờ đầu, cơ lấy đường một phần không cần insulin; sau đó độ nhạy insulin vẫn cao hơn ít nhất khoảng 16 giờ, ở cả người khỏe và người típ 2. Tập đều đặn còn làm tăng lượng GLUT4 trong cơ: ở người, chỉ 7 ngày tập đã làm GLUT4 trong cơ tăng trung bình khoảng 2,8 lần. Nhưng hiệu ứng này cần được duy trì: trên chuột, phần tăng GLUT4 do tập mất đi khoảng 48 giờ sau buổi tập cuối.",
      "Nói cách khác, người tập luyện cần ít insulin hơn cho cùng một bữa ăn: một phần cửa được co cơ mở, phần còn lại mỗi insulin mở được nhiều cửa hơn."
    ]
  },
  {
    "id": "theo-tuoi",
    "title": "Từ trẻ em, dậy thì tới trung niên",
    "paragraphs": [
      "Tuổi dậy thì là ví dụ đẹp nhất về bù trừ khỏe mạnh. Nghiên cứu theo dõi cùng một nhóm trẻ cho thấy trong dậy thì độ nhạy insulin giảm khoảng một nửa, và tụy bù bằng cách tiết insulin tăng khoảng gấp đôi, nên đường huyết vẫn bình thường. Hormone tăng trưởng được cho là nguyên nhân chính, và độ nhạy phục hồi gần như hoàn toàn khi dậy thì kết thúc. Ở trẻ thừa cân, sự phục hồi này có thể không xảy ra.",
      "Ở tuổi trung niên và về già, độ nhạy giảm dần chủ yếu ở cơ, đi cùng mất cơ, tăng mỡ nội tạng và vận động ít đi; tế bào beta cũng bù kém dần. Phần lớn sự suy giảm này gắn với thay đổi thành phần cơ thể nhiều hơn là gắn với tuổi đơn thuần: giảm mỡ bụng và tập luyện, cả sức bền lẫn kháng lực, cải thiện độ nhạy insulin ở người lớn tuổi."
    ]
  },
  {
    "id": "tuy-yeu-dan",
    "title": "Tụy có yếu dần theo thời gian không?",
    "paragraphs": [
      "Ở típ 2, có. Theo phân tích dữ liệu nghiên cứu UKPDS, lúc được chẩn đoán, chức năng tế bào beta chỉ còn khoảng một nửa so với người bình thường và tiếp tục giảm trong những năm sau. Sự suy giảm bắt đầu từ trước khi chẩn đoán, khi đường huyết còn trong vùng tiền tiểu đường.",
      "Điểm đáng chú ý: ở giai đoạn sớm, số tế bào beta gần như chưa giảm; chúng còn đó nhưng hoạt động kém. Nhóm của Roy Taylor cho rằng mỡ tích trong gan và tụy là một nguyên nhân, và trong thử nghiệm DiRECT, gần một nửa người mắc típ 2 trong vòng sáu năm đầu đạt thuyên giảm sau một năm giảm cân mạnh; ở những người thuyên giảm, mỡ gan, mỡ tụy giảm và pha tiết insulin sớm quay lại. Không phải ai cũng phục hồi: người mắc lâu, tế bào beta còn ít thì khó hơn.",
      "Ở típ 1, tế bào beta bị chính hệ miễn dịch phá huỷ, dẫn tới thiếu insulin tuyệt đối và cần tiêm insulin suốt đời. Một dạng tự miễn tiến triển chậm ở người lớn (LADA) dễ bị nhầm là típ 2: trong UKPDS, khoảng 12% người được chẩn đoán típ 2 có kháng thể chống tế bào tiểu đảo."
    ]
  },
  {
    "id": "beo-va-gay",
    "title": "Người béo và người gầy: hai đường dẫn tới cùng một bệnh",
    "paragraphs": [
      "Người béo thường đi đường “độ nhạy giảm mạnh, tụy gồng lâu”: insulin máu rất cao trong nhiều năm, đường huyết vẫn bình thường, cho tới khi tế bào beta không theo kịp.",
      "Người gầy đi đường “tụy bù kém hơn từ đầu”: người Đông Á mắc típ 2 ở chỉ số BMI thấp hơn người châu Âu, ở cùng BMI lại có nhiều mỡ cơ thể và mỡ nội tạng hơn, và rối loạn tế bào beta xuất hiện sớm. Ở các nhóm dân số châu Á, có tới khoảng một nửa người mắc típ 2 có BMI dưới 25. Vì vậy cân nặng bình thường chưa nói lên được mỡ nội tạng hay khả năng bù của tụy."
    ]
  },
  {
    "id": "insulin-gay-benh",
    "title": "Vậy insulin có gây tiểu đường không?",
    "paragraphs": [
      "Quan điểm chính thống: kháng insulin xuất hiện trước, insulin máu cao là phản ứng bù trừ, và tiểu đường chỉ xảy ra khi tế bào beta không bù được nữa. Insulin tăng sau bữa ăn ở người khỏe là bình thường và cần thiết, không phải nguyên nhân gây bệnh.",
      "Quan điểm đang được tranh luận: insulin cao kéo dài có thể tự nó làm giảm độ nhạy, tạo vòng xoắn. Bằng chứng ủng hộ gồm: người và chuột được tiêm insulin liều tăng dần trở nên kháng insulin, và ở một số người béo chưa tiểu đường, tiết insulin quá mức có thể xuất hiện trước kháng insulin. Nhưng hai thứ luôn đi cùng nhau nên rất khó chứng minh cái nào có trước. Cách hiểu cân bằng hiện nay: thừa năng lượng và mỡ tích sai chỗ làm kháng insulin và insulin cao nuôi lẫn nhau; còn bước chuyển thành bệnh luôn cần tế bào beta suy yếu.",
      "Với người đang điều trị tiểu đường, insulin là thuốc cứu sống, không phải thủ phạm; mọi thay đổi điều trị cần bác sĩ quyết định."
    ]
  },
  {
    "id": "tom-tat",
    "title": "Tóm tắt",
    "bullets": [
      "Đường vào tế bào cơ qua cửa GLUT4; số cửa mở xấp xỉ bằng lượng insulin nhân với độ nhạy.",
      "Mất độ nhạy chủ yếu là tín hiệu từ insulin tới kho GLUT4 bị chặn, liên quan tới mỡ tích trong gan và cơ.",
      "Co cơ đưa GLUT4 lên bằng đường riêng không cần insulin; tập đều làm tăng lượng GLUT4 và độ nhạy.",
      "Dậy thì giảm độ nhạy tạm thời và tụy bù được; trung niên giảm dần theo mất cơ, mỡ nội tạng, ít vận động.",
      "Típ 2: tế bào beta yếu dần, mất pha tiết sớm từ rất sớm; một phần người mắc sớm có thể phục hồi khi giảm mạnh mỡ gan, mỡ tụy.",
      "Người gầy vẫn mắc được vì tụy bù kém hoặc mỡ nội tạng cao; típ 1 do miễn dịch phá huỷ tế bào beta."
    ]
  }
]$json$::jsonb,
    $json$
{
  "type": "insulin-map",
  "title": "Một bữa ăn trong tế bào cơ",
  "reference": "truong-thanh",
  "groups": [
    { "id": "khoe", "label": "Người khỏe theo tuổi" },
    { "id": "gong", "label": "Đang gồng" },
    { "id": "benh", "label": "Tiểu đường" }
  ],
  "profiles": [
    {
      "id": "tre-em", "group": "khoe", "label": "Trẻ em",
      "sensitivity": 0.85, "secretion": 0.3, "ectopicFat": 0.05,
      "drivers": [],
      "note": "Độ nhạy cao nên chỉ cần ít insulin. Đường huyết sau ăn lên nhẹ rồi về nhanh."
    },
    {
      "id": "day-thi", "group": "khoe", "label": "Tuổi dậy thì",
      "sensitivity": 0.45, "secretion": 0.56, "ectopicFat": 0.1,
      "drivers": ["Hormone tăng trưởng tăng"],
      "note": "Độ nhạy giảm khoảng một nửa, tụy tiết insulin tăng khoảng gấp đôi: chấm trượt dọc đường cong, vẫn khỏe. Hết dậy thì, độ nhạy phục hồi."
    },
    {
      "id": "truong-thanh", "group": "khoe", "label": "Trưởng thành khỏe",
      "sensitivity": 0.8, "secretion": 0.32, "ectopicFat": 0.1,
      "drivers": [],
      "note": "Mốc so sánh. Pha tiết insulin sớm nhọn, đường huyết về mức cũ trong khoảng hai giờ."
    },
    {
      "id": "trung-nien", "group": "khoe", "label": "Trung niên, ít vận động",
      "sensitivity": 0.55, "secretion": 0.43, "ectopicFat": 0.4,
      "drivers": ["Mất cơ", "Mỡ nội tạng", "Ít vận động"],
      "note": "Độ nhạy giảm dần, tụy tiết nhiều hơn để bù. Vẫn trên đường cong nhưng đã sát mép."
    },
    {
      "id": "beo-bu", "group": "gong", "label": "Béo, đường huyết vẫn ổn",
      "sensitivity": 0.27, "secretion": 0.9, "ectopicFat": 0.75,
      "drivers": ["Mỡ trong gan và cơ", "Tụy tiết gấp nhiều lần"],
      "note": "Đường huyết bình thường, nhưng tụy phải gửi gấp ba lượng insulin vì tín hiệu bị mỡ chặn: mỗi insulin chỉ kéo được ít cửa. Tụy đang gồng hết sức."
    },
    {
      "id": "tien-td", "group": "gong", "label": "Tiền tiểu đường",
      "sensitivity": 0.3, "secretion": 0.55, "ectopicFat": 0.75,
      "drivers": ["Mất pha tiết sớm"],
      "note": "Chấm rơi xuống dưới đường cong: tụy không bù kịp nữa. Đỉnh insulin nhọn ban đầu biến mất, đường huyết sau ăn lên cao và về chậm."
    },
    {
      "id": "t2-beo", "group": "benh", "label": "Típ 2, người béo",
      "sensitivity": 0.22, "secretion": 0.45, "ectopicFat": 0.9,
      "drivers": ["Độ nhạy rất thấp", "Tế bào beta đã mệt"],
      "note": "Insulin vẫn còn, thậm chí cao hơn người khỏe, nhưng không đủ so với mức kháng. Đường huyết cao cả lúc đói."
    },
    {
      "id": "t2-gay", "group": "benh", "label": "Típ 2, người gầy",
      "sensitivity": 0.62, "secretion": 0.16, "ectopicFat": 0.45,
      "drivers": ["Tụy bù kém từ đầu", "Mỡ nội tạng dù cân nặng bình thường"],
      "note": "Độ nhạy giảm ít, nhưng tụy tiết quá ít. Hay gặp ở người châu Á. Cùng vùng dưới đường cong với người béo, nhưng từ hướng khác."
    },
    {
      "id": "t1", "group": "benh", "label": "Típ 1",
      "sensitivity": 0.8, "secretion": 0.03, "ectopicFat": 0.05,
      "drivers": ["Miễn dịch phá huỷ tế bào beta"],
      "note": "Tín hiệu trong tế bào vẫn tốt nhưng gần như không còn insulin để khởi động. Không bù trừ nào được: cần tiêm insulin. Co cơ vẫn mở được một phần cửa."
    },
    {
      "id": "thuyen-giam", "group": "benh", "label": "Típ 2 thuyên giảm",
      "hint": "sau giảm cân mạnh",
      "sensitivity": 0.45, "secretion": 0.52, "ectopicFat": 0.3,
      "drivers": ["Mỡ gan, mỡ tụy giảm", "Pha tiết sớm quay lại"],
      "note": "Ở một phần người mắc sớm (thử nghiệm DiRECT), giảm cân mạnh làm mỡ gan, mỡ tụy giảm và tế bào beta hoạt động lại: chấm quay về đường cong."
    }
  ],
  "journeys": [
    { "id": "duong-beo", "label": "Một đời theo đường béo", "steps": ["tre-em", "day-thi", "truong-thanh", "trung-nien", "beo-bu", "tien-td", "t2-beo"] },
    { "id": "duong-gay", "label": "Một đời theo đường gầy", "steps": ["tre-em", "day-thi", "truong-thanh", "trung-nien", "t2-gay"] }
  ],
  "caption": "Mô hình minh hoạ, không phải số đo: số chìa, số cửa chỉ là cách đếm để thấy phép nhân insulin × độ nhạy. Đường cong sau bữa ăn tính lúc nghỉ, chỉ để so hình dạng. Bản đồ tổng quát dựa trên khái niệm disposition index."
}$json$::jsonb,
    now()
FROM lesson WHERE slug = 'vi-sao-nguoi-beo-lan-nguoi-gay-deu-bi-tieu-duong';

UPDATE lesson l SET current_published_version_id = v.id
FROM lesson_version v
WHERE v.lesson_id = l.id AND l.slug = 'vi-sao-nguoi-beo-lan-nguoi-gay-deu-bi-tieu-duong' AND v.version_no = 1;

INSERT INTO source (lesson_version_id, position, title, publisher, url)
SELECT v.id, s.position, s.title, s.publisher, s.url
FROM lesson_version v
JOIN lesson l ON l.id = v.lesson_id AND l.slug = 'vi-sao-nguoi-beo-lan-nguoi-gay-deu-bi-tieu-duong' AND v.version_no = 1
CROSS JOIN (VALUES
    (1, 'The importance of β-cell failure in the development and progression of type 2 diabetes (Kahn)', 'Journal of Clinical Endocrinology and Metabolism (2001)', 'https://academic.oup.com/jcem/article/86/9/4047/2848331'),
    (2, 'Oral disposition index predicts the development of future diabetes above and beyond fasting and 2-h glucose levels', 'Diabetes Care (2009)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2628704'),
    (3, 'Loss of early insulin secretion leads to postprandial hyperglycaemia (Del Prato)', 'Diabetologia (2003)', 'https://link.springer.com/content/pdf/10.1007%2Fs00125-002-0930-6.pdf'),
    (4, 'Lipid-induced insulin resistance: unravelling the mechanism (Samuel, Petersen, Shulman)', 'The Lancet (2010)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2995547'),
    (5, 'Mechanisms of insulin action and insulin resistance (Petersen, Shulman)', 'Physiological Reviews (2018)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6170977'),
    (6, 'Longitudinal study of physiologic insulin resistance and metabolic changes of puberty (Hannon và cộng sự)', 'Pediatric Research (2006)', 'https://www.nature.com/articles/pr2006404.pdf'),
    (7, 'Insulin sensitivity and secretion from pre-puberty through adulthood (Marwitz và cộng sự)', 'PMC (2020)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7803592'),
    (8, 'Insulin resistance with aging: effects of diet and exercise', 'Sports Medicine (2000), PubMed', 'https://pubmed.ncbi.nlm.nih.gov/11103847/'),
    (9, 'Dysfunction of persisting β cells is a key feature of early type 2 diabetes pathogenesis (Cohrs và cộng sự)', 'Cell Reports (2020)', 'https://doaj.org/article/74611d8ea8d3455cb3cb7f860abbdb27'),
    (10, 'Remission of human type 2 diabetes requires decrease in liver and pancreas fat content but is dependent upon capacity for beta cell recovery', 'Newcastle University, Cell Metabolism (2018)', 'https://www.ncl.ac.uk/press/articles/latest/2018/08/directstudy'),
    (11, 'Two-year results of the randomised Diabetes Remission Clinical Trial (DiRECT)', 'Newcastle University (2019)', 'https://www.ncl.ac.uk/media/wwwnclacuk/newcastlemagneticresonancecentre/files/DiRECT%20-%202%20year%20results.pdf'),
    (12, 'Type 2 diabetes in East Asians: similarities and differences with populations in Europe and the United States (Ma, Chan)', 'Annals of the New York Academy of Sciences (2013)', 'https://pmc.ncbi.nlm.nih.gov/articles/3708105'),
    (13, 'Non-obese Asian type 2 diabetes: regional fat, insulin resistance and β-cell dysfunction', 'Tổng quan, PMC', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6152525'),
    (14, 'Pathophysiology, phenotypes and management of type 2 diabetes mellitus in Indian and Chinese populations (Ke và cộng sự)', 'Nature Reviews Endocrinology (2022)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9067000'),
    (15, 'Type 1 diabetes', 'StatPearls, NCBI Bookshelf', 'https://www.ncbi.nlm.nih.gov/books/NBK507713/'),
    (16, 'Latent autoimmune diabetes of adults', 'StatPearls, NCBI Bookshelf', 'https://www.ncbi.nlm.nih.gov/books/NBK557897/'),
    (17, 'Insulin resistance and hyperinsulinemia: is hyperinsulinemia the cart or the horse? (Shanik và cộng sự)', 'Diabetes Care (2008), PubMed', 'https://pubmed.ncbi.nlm.nih.gov/18227495/'),
    (18, 'Insulin resistance and hyperinsulinemia: the egg and the chicken (Abdul-Ghani, DeFronzo)', 'Journal of Clinical Endocrinology and Metabolism (2021)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7993580'),
    (19, 'Evidence for defects in the trafficking and translocation of GLUT4 glucose transporters in skeletal muscle as a cause of human insulin resistance (Garvey và cộng sự)', 'Journal of Clinical Investigation (1998)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC508827'),
    (20, 'GLUT4 and UBC9 protein expression is reduced in muscle from type 2 diabetic patients with severe insulin resistance', 'PLoS One (2011), PubMed', 'https://pubmed.ncbi.nlm.nih.gov/22114711/'),
    (21, 'Exercise and type 2 diabetes: molecular mechanisms regulating glucose uptake in skeletal muscle (Stanford, Goodyear)', 'Advances in Physiology Education (2014)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4315445'),
    (22, 'Exercise and insulin sensitivity: a review', 'International Journal of Sports Medicine (2000), PubMed', 'https://pubmed.ncbi.nlm.nih.gov/10683091/'),
    (23, 'Seven days of exercise increase GLUT-4 protein content in human skeletal muscle', 'Journal of Applied Physiology (1995), PubMed', 'https://pubmed.ncbi.nlm.nih.gov/8847256'),
    (24, 'Short-term exercise training and detraining: GLUT-4 and insulin-stimulated glucose transport in rat muscle', 'Nghiên cứu trên chuột, PMC', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2754275')
) AS s (position, title, publisher, url);

INSERT INTO quiz_question (lesson_version_id, position, text, options_json, correct_index, explanation)
SELECT v.id, q.position, q.text, q.options::jsonb, q.correct_index, q.explanation
FROM lesson_version v
JOIN lesson l ON l.id = v.lesson_id AND l.slug = 'vi-sao-nguoi-beo-lan-nguoi-gay-deu-bi-tieu-duong' AND v.version_no = 1
CROSS JOIN (VALUES
    (1, 'Một người béo có đường huyết lúc đói bình thường. Insulin máu của họ thường thế nào?',
        '["Cao hơn người khỏe, vì tụy đang bù cho độ nhạy thấp", "Thấp hơn người khỏe", "Gần như bằng không"]',
        0, 'Độ nhạy giảm thì tụy phải tiết nhiều insulin hơn để giữ đường huyết; đường huyết bình thường không có nghĩa là tụy đang làm việc nhẹ nhàng.'),
    (2, 'Dấu hiệu nào xuất hiện sớm khi tế bào beta bắt đầu yếu?',
        '["Mất đợt tiết insulin nhanh ngay sau ăn (pha sớm)", "Hết hẳn insulin trong máu", "Đường huyết lúc đói tăng rất cao"]',
        0, 'Mất pha sớm gặp từ giai đoạn tiền tiểu đường, khi đường huyết lúc đói còn gần bình thường.'),
    (3, 'Điều gì phân biệt típ 1 với típ 2 rõ nhất?',
        '["Típ 1 do miễn dịch phá huỷ tế bào beta, gần như không còn insulin", "Típ 1 chỉ gặp ở người béo", "Típ 1 là típ 2 nặng hơn"]',
        0, 'Ở típ 1, hệ miễn dịch phá huỷ tế bào beta nên thiếu insulin tuyệt đối; độ nhạy insulin có thể vẫn tốt.'),
    (4, 'Vì sao khi đang vận động, cơ vẫn lấy đường tốt kể cả ở người kháng insulin?',
        '["Co cơ đưa GLUT4 lên màng bằng đường riêng, không cần insulin", "Vận động làm tụy tiết nhiều insulin hơn", "Vận động làm đường trong máu tự biến mất"]',
        0, 'Insulin và co cơ là hai tác nhân đưa GLUT4 lên màng; đường của co cơ không đi qua chuỗi tín hiệu insulin đang bị nghẽn.')
) AS q (position, text, options, correct_index, explanation);
