-- =====================================================================
-- V8: Bài "Vì sao cơn đói đến đúng giờ?" (cụm Năng lượng, bài về tín hiệu đói: ghrelin, leptin).
-- Áp dụng cho mọi lịch ăn: ba bữa, bỏ bữa sáng, một bữa tối.
-- Mô hình tương tác kiểu mới "rhythm-chart": đường ghrelin MINH HOẠ theo giờ trong ngày, tính từ giờ ăn
-- theo hình dạng mô tả trong nghiên cứu (tăng dần trước bữa quen, giảm trong khoảng 1 giờ sau ăn,
-- nhích lên khi nhịn lâu). Không có trục số: đây là hình dạng, không phải số đo.
-- Lưu ý Flyway: sau thẻ $json$ luôn xuống dòng (xem V3).
-- =====================================================================

INSERT INTO lesson (topic_id, slug, question, display_order)
SELECT id, 'vi-sao-con-doi-den-dung-gio', 'Vì sao cơn đói đến đúng giờ?', 15
FROM topic WHERE slug = 'nang-luong';

INSERT INTO lesson_context (lesson_id, context_id)
SELECT l.id, c.id FROM lesson l, life_context c
WHERE l.slug = 'vi-sao-con-doi-den-dung-gio' AND c.slug = 'an-uong';

INSERT INTO lesson_version (lesson_id, version_no, status, teaser, short_answer, body_json, interactive_config_json, published_at)
SELECT id, 1, 'PUBLISHED',
    'Chọn lịch ba bữa, bỏ bữa sáng hay một bữa tối, rồi xem tín hiệu đói dâng lên đúng trước giờ bạn quen ăn.',
    'Ghrelin, hormone duy nhất trong máu được biết là kích thích ăn, tăng dần ngay trước những bữa bạn quen ăn và giảm trong khoảng một giờ sau khi ăn. Một phần cơn tăng đó là phản xạ học được: ăn đều vào giờ nào, cơ thể chuẩn bị cho bữa vào giờ đó. Còn leptin là tín hiệu dài hạn, phản ánh chủ yếu lượng mỡ dự trữ, nên không bị điều khiển bởi từng bữa ăn.',
    $json$
[
  {
    "id": "ghrelin",
    "title": "Ghrelin: tín hiệu \"sắp tới giờ ăn\"",
    "paragraphs": [
      "Ghrelin do dạ dày tiết ra và là hormone duy nhất trong máu được biết có tác dụng kích thích ăn. Khi đo nhiều lần trong ngày ở người ăn theo giờ cố định, ghrelin tăng gần gấp đôi ngay trước mỗi bữa và giảm về mức thấp trong vòng một giờ sau khi ăn, ngược chiều với insulin.",
      "Cơn tăng trước bữa xảy ra cả ở người ăn theo lịch cố định lẫn người tự chọn lúc ăn, nên ghrelin được xem là một tín hiệu góp phần khởi động bữa ăn."
    ]
  },
  {
    "id": "hoc-gio-an",
    "title": "Cơ thể học giờ ăn của bạn",
    "paragraphs": [
      "Ở chuột được tập ăn theo giờ, ghrelin tăng đều trong hai giờ trước giờ ăn quen thuộc, kể cả khi lượng dưỡng chất trong cơ thể chưa đổi. Nghĩa là một phần tín hiệu đói là phản xạ học được, giống chuông báo giờ, chứ không chỉ do thiếu năng lượng.",
      "Từ đó có một hệ quả hợp lý: ăn đều vào giờ nào thì cơn đói hay đến vào giờ đó, và khi đổi lịch ăn, cơ thể cần thời gian để học lại. Đây là suy luận từ cơ chế, chưa có thử nghiệm đo chính xác cần bao lâu."
    ]
  },
  {
    "id": "bua-truoc-bua-sau",
    "title": "Bữa trước ảnh hưởng cơn đói bữa sau",
    "paragraphs": [
      "Ở phụ nữ ăn ba bữa và một bữa phụ, càng ăn nhiều ở các bữa trước thì cơn tăng ghrelin trước bữa tối càng thấp. Ghrelin không chỉ theo đồng hồ mà còn theo lượng đã ăn trong ngày.",
      "Không phải chất nào cũng hãm ghrelin như nhau: chất béo hãm ghrelin kém hơn các nhóm chất khác."
    ]
  },
  {
    "id": "leptin",
    "title": "Leptin: tín hiệu dài hạn về kho mỡ",
    "paragraphs": [
      "Leptin do tế bào mỡ tiết ra. Lượng leptin trong máu chủ yếu phản ánh tổng lượng mỡ, không phản ánh từng bữa ăn: một bữa nhiều hay ít chất béo sau một đêm nhịn không làm leptin đổi.",
      "Nhưng nhịn hẳn vài ngày thì khác: ở phụ nữ không béo phì nhịn ba ngày, cân nặng chỉ giảm vài phần trăm mà leptin giảm mạnh hơn nhiều so với lượng mỡ mất đi, rồi về lại mức cũ trong vòng 12 giờ sau khi ăn lại.",
      "Sau khi giảm cân, leptin và insulin thấp đi còn ghrelin cao lên; tổ hợp này làm tăng cảm giác thèm ăn và giảm tốc độ chuyển hoá. Vì vậy không thể \"điều khiển\" leptin trực tiếp: nó đi theo lượng mỡ và trạng thái năng lượng. Điều làm được là chọn cách ăn khiến cơn đói dễ chịu đựng, phần này nối sang bài \"Vì sao ăn ít mà vẫn khó giảm mỡ?\"."
    ]
  },
  {
    "id": "mot-bua-hay-ba-bua",
    "title": "Một bữa hay ba bữa?",
    "paragraphs": [
      "Một thử nghiệm có kiểm soát cho người cân nặng bình thường ăn cùng tổng năng lượng trong một bữa hoặc ba bữa mỗi ngày. Khi ăn một bữa, khối mỡ giảm, nhưng cảm giác đói tăng rõ rệt; huyết áp và cholesterol (cả LDL lẫn HDL) cũng tăng. Thử nghiệm kéo dài 8 tuần, người tham gia được xếp lịch chứ không tự chọn.",
      "Khi tổng năng lượng được giữ như nhau, thời điểm ăn không tạo thêm lợi thế giảm cân: thử nghiệm 12 tháng trên tạp chí NEJM thấy ăn trong khung 8 giờ kèm cắt calo không tốt hơn có ý nghĩa so với chỉ cắt calo.",
      "Cách hiểu thực tế: lịch ăn tốt là lịch giúp bạn ăn đủ chất, kiểm soát được tổng lượng ăn và giữ được lâu. Với người tập, bữa ăn duy nhất cần đủ đạm. Người có bệnh tiểu đường, đang dùng thuốc hạ đường huyết hay từng có rối loạn ăn uống nên hỏi bác sĩ trước khi đổi sang nhịn lâu."
    ]
  },
  {
    "id": "ghi-nho",
    "title": "Ghi nhớ nhanh",
    "bullets": [
      "Ghrelin tăng ngay trước những bữa quen, giảm trong khoảng một giờ sau ăn.",
      "Một phần cơn đói là phản xạ học được theo lịch ăn; đổi lịch thì cơ thể cần thời gian học lại.",
      "Leptin phản ánh kho mỡ, không phản ánh từng bữa; nhịn vài ngày hoặc giảm cân làm leptin giảm và ghrelin tăng.",
      "Cùng tổng năng lượng, một bữa hay ba bữa, ăn trong khung giờ hay không, đều không tạo khác biệt lớn về cân nặng; chọn lịch bạn duy trì được."
    ]
  }
]$json$::jsonb,
    $json$
{
  "type": "rhythm-chart",
  "title": "Tín hiệu đói trong một ngày",
  "signal": "Ghrelin",
  "schedules": [
    {
      "id": "ba-bua",
      "label": "Ba bữa",
      "hint": "7 giờ, 12 giờ, 19 giờ",
      "meals": [7, 12, 19],
      "note": "Ba cơn tăng nhỏ, mỗi cơn ngay trước một bữa quen. Sau mỗi bữa tín hiệu giảm nhanh, nên cơn đói đến rồi đi đều đặn."
    },
    {
      "id": "bo-sang",
      "label": "Bỏ bữa sáng",
      "hint": "12 giờ, 19 giờ",
      "meals": [12, 19],
      "note": "Khoảng nhịn từ tối tới trưa dài hơn nên tín hiệu nhích lên trong buổi sáng, rồi dâng mạnh trước bữa trưa. Khi đã quen lịch, buổi sáng không còn là \"giờ ăn\" để cơ thể chuẩn bị."
    },
    {
      "id": "mot-bua",
      "label": "Một bữa tối",
      "hint": "19 giờ",
      "meals": [19],
      "note": "Chỉ một cơn tăng lớn trước bữa tối quen. Ghrelin vẫn nhích dần khi nhịn lâu, nên ngày đầu đổi lịch thường đói hơn; theo cơ chế học giờ ăn, các cơn báo vào giờ cũ có thể nhạt dần khi lịch mới thành nếp."
    }
  ],
  "caption": "Đường minh hoạ hình dạng, không phải số đo: tăng dần trong khoảng hai giờ trước bữa quen, giảm về mức thấp trong khoảng một giờ sau ăn (Cummings 2001), nhích lên khi nhịn lâu. Mức thật khác nhau theo từng người và từng bữa."
}$json$::jsonb,
    now()
FROM lesson WHERE slug = 'vi-sao-con-doi-den-dung-gio';

UPDATE lesson l SET current_published_version_id = v.id
FROM lesson_version v
WHERE v.lesson_id = l.id AND l.slug = 'vi-sao-con-doi-den-dung-gio' AND v.version_no = 1;

INSERT INTO source (lesson_version_id, position, title, publisher, url)
SELECT v.id, s.position, s.title, s.publisher, s.url
FROM lesson_version v
JOIN lesson l ON l.id = v.lesson_id AND l.slug = 'vi-sao-con-doi-den-dung-gio' AND v.version_no = 1
CROSS JOIN (VALUES
    (1, 'A preprandial rise in plasma ghrelin levels suggests a role in meal initiation in humans (Cummings và cộng sự)', 'Diabetes (2001), PubMed', 'https://pubmed.ncbi.nlm.nih.gov/11473029/'),
    (2, 'Ghrelin and the short- and long-term regulation of appetite and body weight', 'Tổng quan, PubMed', 'https://pubmed.ncbi.nlm.nih.gov/16859720/'),
    (3, 'Effects of a fixed meal pattern on ghrelin secretion: evidence for a learned response independent of nutrient status', 'Nghiên cứu trên chuột, Duke University', 'https://scholars.duke.edu/individual/pub1027059'),
    (4, 'Meal-related ghrelin profiles across a day of three meals and a snack', 'Thieme', 'https://www.thieme-connect.de/products/ejournals/abstract/10.1055/s-2006-925397?lang=en'),
    (5, 'Effect of fasting, refeeding, and dietary fat restriction on plasma leptin levels', 'Journal of Clinical Endocrinology and Metabolism (1997), PubMed', 'https://pubmed.ncbi.nlm.nih.gov/9024254/'),
    (6, 'Association of Cognitive Restraint with Ghrelin, Leptin, and Insulin Levels in Subjects Who Are Not Weight-Reduced', 'NIH Public Access', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2976766'),
    (7, 'A controlled trial of reduced meal frequency without caloric restriction in healthy, normal-weight, middle-aged adults (Stote và cộng sự)', 'American Journal of Clinical Nutrition (2007)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2645638'),
    (8, 'Calorie Restriction with or without Time-Restricted Eating in Weight Loss', 'New England Journal of Medicine (2022), PubMed', 'https://pubmed.ncbi.nlm.nih.gov/35443107/')
) AS s (position, title, publisher, url);

INSERT INTO quiz_question (lesson_version_id, position, text, options_json, correct_index, explanation)
SELECT v.id, q.position, q.text, q.options::jsonb, q.correct_index, q.explanation
FROM lesson_version v
JOIN lesson l ON l.id = v.lesson_id AND l.slug = 'vi-sao-con-doi-den-dung-gio' AND v.version_no = 1
CROSS JOIN (VALUES
    (1, 'Ghrelin thay đổi thế nào quanh một bữa ăn quen?',
        '["Tăng trước bữa, giảm trong khoảng một giờ sau ăn", "Giảm trước bữa, tăng sau ăn", "Gần như không đổi"]',
        0, 'Ở người ăn theo giờ cố định, ghrelin tăng gần gấp đôi ngay trước mỗi bữa rồi giảm về mức thấp trong vòng một giờ sau ăn.'),
    (2, 'Lượng leptin trong máu chủ yếu phản ánh điều gì?',
        '["Bữa ăn vừa xong", "Tổng lượng mỡ dự trữ", "Lượng đường trong máu lúc đó"]',
        1, 'Leptin chủ yếu phản ánh tổng lượng mỡ; một bữa ăn đơn lẻ không làm leptin đổi, nhưng nhịn vài ngày thì leptin giảm mạnh.'),
    (3, 'Thử nghiệm 12 tháng so sánh "ăn trong khung 8 giờ + cắt calo" với "chỉ cắt calo" cho kết quả gì?',
        '["Ăn trong khung giờ giảm cân nhiều hơn hẳn", "Khác biệt không có ý nghĩa thống kê", "Chỉ cắt calo kém hơn hẳn"]',
        1, 'Khi tổng năng lượng tương đương, ăn trong khung giờ không tốt hơn có ý nghĩa so với chỉ cắt calo.')
) AS q (position, text, options, correct_index, explanation);
