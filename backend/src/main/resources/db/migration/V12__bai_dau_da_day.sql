-- =====================================================================
-- V12: Bài "Bỏ bữa sáng có làm đau dạ dày không?" (cụm Tiêu hoá).
-- Hình tương tác kiểu mới "stomach-wall": mặt cắt thành dạ dày. Người đọc chọn bụng đói / vừa ăn,
-- nguyên nhân tổn thương (H. pylori, NSAID) và thuốc (trung hoà, PPI, PPI + kháng sinh).
-- Mức axit trong cấu hình là tương đối (0..1) để minh hoạ hai ý có nguồn:
--   - ăn vào làm dạ dày tiết nhiều axit hơn, nhưng thức ăn đệm nên lòng dạ dày bớt chua một lúc
--     (MSD Manual; Vo 2005: bữa tối nhiều mỡ giữ pH > 4 khoảng 150 phút, bữa trưa cay 45 phút);
--   - bụng rỗng vẫn tiết axit liên tục, lòng dạ dày rất chua.
-- Nguồn: 5 nguồn chính (CLAUDE.md); nghiên cứu phụ ghi tên tác giả và năm ngay trong bài.
-- Lưu ý Flyway: sau thẻ $json$ luôn xuống dòng (xem V3). Trong JSON dùng ngoặc kép cong “ ” cho trích dẫn.
-- =====================================================================

INSERT INTO lesson (topic_id, slug, question, display_order)
SELECT id, 'bo-bua-sang-co-lam-dau-da-day-khong', 'Bỏ bữa sáng có làm đau dạ dày không?', 19
FROM topic WHERE slug = 'tieu-hoa';

INSERT INTO lesson_context (lesson_id, context_id)
SELECT l.id, c.id FROM lesson l, life_context c
WHERE l.slug = 'bo-bua-sang-co-lam-dau-da-day-khong' AND c.slug = 'an-uong';

INSERT INTO lesson_version (lesson_id, version_no, status, teaser, short_answer, body_json, interactive_config_json, published_at)
SELECT id, 1, 'PUBLISHED',
    'Chọn bụng đói hay vừa ăn, thêm vi khuẩn H. pylori hoặc thuốc giảm đau, rồi thử từng loại thuốc dạ dày để xem axit, lớp nhày và vết loét thay đổi ra sao.',
    'Bụng rỗng không tự làm loét dạ dày. Dạ dày luôn chua, kể cả khi đói, nhưng có lớp nhày và bicarbonat che chắn. Cơn “đau khi đói” xảy ra khi lớp này đã có chỗ hở: không có thức ăn đệm, axit chạm vào vết thương. Hai nguyên nhân gây loét thường gặp nhất là vi khuẩn H. pylori và thuốc giảm đau nhóm NSAID, không phải bỏ bữa. Thuốc giảm axit không chỉ chữa ngọn: bớt axit thì vết loét tự lành; còn muốn khỏi hẳn phải bỏ nguyên nhân.',
    $json$
[
  {
    "id": "tu-bao-ve",
    "title": "Dạ dày tự bảo vệ trước axit của chính nó",
    "paragraphs": [
      "Tế bào viền trong các tuyến dạ dày bơm axit vào lòng dạ dày bằng một “bơm proton”: mỗi lần đẩy một ion H⁺ ra, kéo một ion K⁺ vào. Axit giúp tiêu hoá đạm và diệt vi khuẩn theo thức ăn vào.",
      "Để không tự tiêu hoá mình, dạ dày phủ một lớp nhày có bicarbonat (chất kiềm). Lớp này tạo ra một dải chuyển tiếp: lòng dạ dày rất chua, nhưng sát bề mặt tế bào gần như trung tính. Bên dưới, prostaglandin và các yếu tố tăng trưởng giữ cho lớp tế bào phủ được sửa chữa liên tục."
    ]
  },
  {
    "id": "luc-doi",
    "title": "Bụng đói: vẫn có axit, nhưng ít hơn lúc ăn",
    "paragraphs": [
      "Việc tiết axit được thức ăn khởi động: chỉ nghĩ tới, ngửi hay nếm món ăn cũng đã kích thích. Giữa các bữa, dạ dày vẫn tiết một lượng nhỏ liên tục; đo suốt 24 giờ thì lòng dạ dày chua nhất vào buổi tối và ban đêm (Merki 1988).",
      "Khi ăn, dạ dày tiết nhiều axit hơn hẳn, nhưng thức ăn đệm axit nên lòng dạ dày bớt chua trong một thời gian. Thời gian này tuỳ bữa: một nghiên cứu đo pH thấy bữa tối nhiều mỡ giữ pH trên 4 khoảng 150 phút, bữa trưa cay khoảng 45 phút, còn bữa sáng nhạt không lúc nào đưa pH lên quá 4 (Vo 2005).",
      "Vậy câu “phải ăn để trung hoà axit” chỉ đúng một phần: thức ăn làm dịu lòng dạ dày tạm thời, rồi chính nó kích thích tiết thêm axit."
    ]
  },
  {
    "id": "dau-khi-doi",
    "title": "Cơn đau khi đói từ đâu ra?",
    "paragraphs": [
      "Cách hiểu “lớp nhày bị tổn thương, đói thì axit làm xót” là đúng hướng. Với một số người bị loét, cơn đau đến khi bụng rỗng hoặc ban đêm và đỡ một lúc sau khi ăn; với người khác, ăn vào lại đau hơn. Nhiều người bị loét mà không thấy gì cho tới khi có biến chứng.",
      "Điều quan trọng là thứ tự: vết loét có trước, cái đói chỉ làm lộ ra. Hai nguyên nhân gây loét thường gặp nhất là vi khuẩn H. pylori và thuốc giảm đau chống viêm không steroid (NSAID: aspirin, ibuprofen, naproxen…). Một tổng quan năm 2024 ước tính H. pylori có mặt ở khoảng 42% người bị loét, NSAID ở khoảng 36% (JAMA 2024).",
      "Bỏ bữa sáng thì sao? Một số khảo sát thấy người ăn uống thất thường hay than khó tiêu hơn, nhưng các khảo sát này chụp một thời điểm nên không cho biết cái nào gây ra cái nào. Chưa có bằng chứng bỏ bữa tự làm thủng lớp bảo vệ. Vì vậy người dạ dày khoẻ ăn một bữa tối vẫn thấy bình thường."
    ]
  },
  {
    "id": "thua-hay-thieu",
    "title": "Thừa axit hay thiếu axit?",
    "paragraphs": [
      "Tuỳ bệnh, không phải ai đau dạ dày cũng “thừa axit”. Người loét tá tràng thường có lòng dạ dày chua hơn người khoẻ, dù khoảng một phần tư vẫn trong mức bình thường (Merki 1988). Người viêm dạ dày mạn lâu năm ở tuổi cao thì lượng axit lại giảm. Trào ngược là axit đi sai chỗ, lên thực quản, chứ không nhất thiết do tiết nhiều. Còn khó tiêu chức năng thường có lượng axit bình thường, dạ dày chỉ nhạy cảm hơn."
    ]
  },
  {
    "id": "nhin-cho-nghi",
    "title": "Bớt ăn để dạ dày “nghỉ” có tự lành?",
    "paragraphs": [
      "Dạ dày không thực sự nghỉ: bụng rỗng vẫn tiết axit, nhất là ban đêm. Ngày trước, người bị loét hay được cho ăn sữa, cháo nhạt từng chút một; các thử nghiệm không thấy cách này giúp lành nhanh hơn, và sữa chỉ đệm axit chốc lát rồi lại kích thích tiết thêm (Marotta 1991).",
      "Theo NIDDK (Viện Y tế Quốc gia Hoa Kỳ), chưa thấy chế độ ăn đóng vai trò quan trọng trong việc gây ra, phòng hay chữa loét, nên bác sĩ không khuyên kiêng món cụ thể nào; bỏ thuốc lá thì có giúp vết loét lành. Vết loét nhỏ có thể tự lành, nhưng dễ tái lại nếu nguyên nhân vẫn còn."
    ]
  },
  {
    "id": "pho-bien",
    "title": "Các vấn đề dạ dày phổ biến nhất",
    "bullets": [
      "Khó tiêu chức năng: phổ biến nhất. Đau, nóng rát vùng thượng vị, no sớm, đầy bụng, nhưng nội soi không thấy tổn thương; chiếm khoảng 70% số người khó tiêu.",
      "Trào ngược dạ dày thực quản: ợ nóng, nóng rát sau xương ức do axit lên thực quản.",
      "Viêm dạ dày do H. pylori: rất phổ biến ở Việt Nam, khảo sát ở Hà Nội và Hà Tây thấy khoảng 3/4 người có kháng thể (Hoang 2005). Phần lớn người nhiễm không bị loét; một nghiên cứu ở bệnh viện thấy loét ở khoảng 21% người nhiễm so với 1% người không nhiễm (2010).",
      "Loét dạ dày, tá tràng: chủ yếu do H. pylori và NSAID; biến chứng là chảy máu, thủng, hẹp môn vị."
    ]
  },
  {
    "id": "thuoc",
    "title": "Các loại thuốc dạ dày làm gì?",
    "bullets": [
      "Thuốc trung hoà (antacid): chất kiềm nhẹ dập phần axit đang có. Dịu nhanh, tác dụng ngắn.",
      "Thuốc kháng H2: chặn tín hiệu histamine báo tế bào viền tiết axit.",
      "Thuốc ức chế bơm proton (PPI, tên thường tận cùng “-prazol”): khoá thẳng bơm axit, giảm axit mạnh nhất.",
      "Thuốc bao phủ (sucralfat, bismuth): phủ lên bề mặt vết loét.",
      "Phác đồ diệt H. pylori: PPI cùng kháng sinh (có thể thêm bismuth), sau đó xét nghiệm lại để chắc vi khuẩn đã hết."
    ]
  },
  {
    "id": "chua-ngon",
    "title": "Giảm axit có phải chỉ chữa ngọn?",
    "paragraphs": [
      "Giảm axit không phải là giấu bệnh. Lớp tế bào phủ tự sửa rất nhanh khi không bị axit ăn mòn liên tục: trong một thử nghiệm so sánh hai loại PPI, cả hai đều làm lành trên 90% vết loét tá tràng sau 4 tuần (1999). Nhưng phần “gốc” là nguyên nhân: diệt H. pylori thì vết loét ít tái phát; loét do NSAID cần ngừng hoặc đổi thuốc theo bác sĩ.",
      "Ở Việt Nam, H. pylori kháng kháng sinh ngày càng nhiều (đồng thuận của Hội Tiêu hoá Việt Nam 2022), nên không tự mua kháng sinh hay tự dùng PPI kéo dài."
    ]
  },
  {
    "id": "di-kham",
    "title": "Khi nào cần đi khám",
    "paragraphs": [
      "Cần khám ngay khi phân đen như bã cà phê hoặc có máu, nôn ra máu hoặc chất như bã cà phê, đau bụng dữ dội đột ngột không hết, chóng mặt hay ngất. Đau vùng thượng vị kéo dài cũng nên khám: hướng dẫn của Hội Tiêu hoá Hoa Kỳ và Canada khuyên người dưới 60 tuổi xét nghiệm H. pylori (và điều trị nếu dương tính), người từ 60 tuổi nội soi. Bài học này không thay cho chẩn đoán của bác sĩ."
    ]
  },
  {
    "id": "tom-tat",
    "title": "Tóm tắt",
    "bullets": [
      "Dạ dày luôn chua, kể cả khi đói; lớp nhày và bicarbonat che chắn nên dạ dày khoẻ không xót.",
      "Ăn vào làm tiết nhiều axit hơn, thức ăn chỉ đệm tạm thời.",
      "Đau khi đói là dấu hiệu lớp bảo vệ đã có chỗ hở, không phải do bỏ bữa mà ra.",
      "Nguyên nhân loét thường gặp nhất: H. pylori và NSAID. Ăn kiêng không chữa được loét.",
      "Giảm axit giúp vết loét tự lành; diệt H. pylori hoặc ngừng NSAID mới ngăn tái phát."
    ]
  }
]$json$::jsonb,
    $json$
{
  "type": "stomach-wall",
  "title": "Mặt cắt thành dạ dày",
  "meal": {
    "fasting": { "output": 0.3, "lumen": 0.9 },
    "fed": { "output": 1, "lumen": 0.35 }
  },
  "painAbove": 0.5,
  "causes": [
    { "id": "hp", "label": "Nhiễm H. pylori", "damage": 0.45 },
    { "id": "nsaid", "label": "Hay uống thuốc giảm đau NSAID", "damage": 0.45 }
  ],
  "treatments": [
    { "id": "none", "label": "Không dùng", "how": "Không dùng thuốc.", "acid": { "output": 1, "lumen": 1 } },
    { "id": "antacid", "label": "Thuốc trung hoà", "how": "Chất kiềm nhẹ dập phần axit đang có trong lòng dạ dày; tế bào viền vẫn bơm như cũ. Dịu nhanh, tác dụng ngắn.", "acid": { "output": 1, "lumen": 0.35 } },
    { "id": "ppi", "label": "PPI", "how": "Thuốc ức chế bơm proton (tên thường tận cùng “-prazol”) khoá bơm axit của tế bào viền, giảm axit cả ngày.", "acid": { "output": 0.15, "lumen": 0.35 } },
    { "id": "erad", "label": "PPI + kháng sinh", "how": "PPI cùng kháng sinh (có thể thêm bismuth) để diệt H. pylori, sau đó xét nghiệm lại xem vi khuẩn đã hết chưa.", "acid": { "output": 0.15, "lumen": 0.35 } }
  ],
  "now": {
    "healthy": { "title": "Lớp bảo vệ còn nguyên: không xót", "text": "Đói thì lòng dạ dày rất chua, vừa ăn thì bớt chua; lúc nào axit cũng bị lớp nhày và bicarbonat chặn lại. Bụng rỗng tự nó không gây loét." },
    "pain": { "title": "Axit chạm vào ổ loét: xót", "text": "Đây là cơn “đau khi đói”: không có thức ăn đệm, axit chạm vào chỗ hở. Cái đói làm lộ vết thương, không tạo ra vết thương." },
    "buffered": { "title": "Ăn vào đỡ xót, nhưng chỉ tạm", "text": "Thức ăn đệm axit nên lòng dạ dày bớt chua. Nhưng ăn cũng làm dạ dày tiết nhiều axit hơn; khi thức ăn xuống ruột, cơn xót có thể quay lại. Ở một số người, ăn vào lại đau hơn." },
    "antacid": { "title": "Dịu nhanh, nhưng ngắn", "text": "Thuốc trung hoà dập phần axit đang có, không làm tế bào viền bớt bơm. Hợp để đỡ cơn, không phải để chữa lành." },
    "suppressed": { "title": "Axit ít hẳn: hết xót, vết loét có điều kiện lành", "text": "PPI khoá bơm nên lòng dạ dày dịu. Lớp tế bào phủ tự sửa rất nhanh khi không bị axit ăn mòn liên tục." }
  },
  "later": {
    "healthy": { "title": "Không có gì cần chữa", "text": "Dạ dày khoẻ thì ăn một, hai hay ba bữa đều được; bỏ bữa không tự làm thủng lớp nhày." },
    "unhealed": { "title": "Nguyên nhân còn nguyên", "text": "Không giảm axit và không bỏ nguyên nhân thì vết loét có thể dai dẳng, hoặc lành rồi tái lại; nặng có thể chảy máu, thủng." },
    "relapse-hp": { "title": "Lành, nhưng dễ tái phát", "text": "PPI làm lành vết loét, nhưng H. pylori vẫn sống trong lớp nhày. Ngừng thuốc là lớp bảo vệ lại bị phá; cần diệt vi khuẩn mới chữa tận gốc." },
    "stop-nsaid": { "title": "Lành, nếu ngừng hoặc đổi thuốc giảm đau", "text": "Vết loét do NSAID lành khi dùng PPI; muốn không tái lại cần ngừng hoặc đổi NSAID theo bác sĩ, hoặc dùng kèm thuốc bảo vệ nếu buộc phải uống." },
    "cured": { "title": "Chữa tận gốc", "text": "Diệt sạch H. pylori và vết loét đã lành: khả năng tái phát giảm hẳn. Cần xét nghiệm lại để chắc vi khuẩn đã hết." },
    "cured-stop-nsaid": { "title": "Hết H. pylori, còn NSAID", "text": "Vi khuẩn đã diệt, vết loét lành; nhưng nếu tiếp tục uống NSAID thì vẫn có thể loét lại." },
    "no-hp": { "title": "Kháng sinh là thừa", "text": "Không nhiễm H. pylori thì kháng sinh không giúp gì, còn làm vi khuẩn kháng thuốc nhiều hơn. Vết loét lành nhờ PPI; NSAID vẫn cần ngừng hoặc đổi." }
  },
  "caption": "Các mức axit và lớp bảo vệ là tương đối để so sánh, không phải số đo. Hình không thay chẩn đoán: đau dạ dày kéo dài cần đi khám, xét nghiệm H. pylori hoặc nội soi."
}$json$::jsonb,
    now()
FROM lesson WHERE slug = 'bo-bua-sang-co-lam-dau-da-day-khong';

UPDATE lesson l SET current_published_version_id = v.id
FROM lesson_version v
WHERE v.lesson_id = l.id AND l.slug = 'bo-bua-sang-co-lam-dau-da-day-khong' AND v.version_no = 1;

INSERT INTO source (lesson_version_id, position, title, publisher, url)
SELECT v.id, s.position, s.title, s.publisher, s.url
FROM lesson_version v
JOIN lesson l ON l.id = v.lesson_id AND l.slug = 'bo-bua-sang-co-lam-dau-da-day-khong' AND v.version_no = 1
CROSS JOIN (VALUES
    (1, 'Peptic Ulcers (Stomach or Duodenal Ulcers): symptoms, causes, treatment, diet', 'NIDDK, Viện Y tế Quốc gia Hoa Kỳ', 'https://www.niddk.nih.gov/health-information/digestive-diseases/peptic-ulcers-stomach-ulcers/all-content'),
    (2, 'Peptic ulcer disease (Seminar)', 'The Lancet (2024), PubMed', 'https://pubmed.ncbi.nlm.nih.gov/38885678/'),
    (3, 'Overview of Acid Secretion', 'MSD Manual Professional Version', 'https://www.msdmanuals.com/professional/gastrointestinal-disorders/gastritis-and-peptic-ulcer-disease/overview-of-acid-secretion'),
    (4, 'ACG and CAG Clinical Guideline: Management of Dyspepsia', 'American Journal of Gastroenterology (2017), PubMed', 'https://pubmed.ncbi.nlm.nih.gov/28631728/'),
    (5, 'Vietnam Association of Gastroenterology (VNAGE) consensus on the management of Helicobacter pylori infection', 'Frontiers in Medicine (2022)', 'https://doi.org/10.3389/fmed.2022.1065045')
) AS s (position, title, publisher, url);

INSERT INTO quiz_question (lesson_version_id, position, text, options_json, correct_index, explanation)
SELECT v.id, q.position, q.text, q.options::jsonb, q.correct_index, q.explanation
FROM lesson_version v
JOIN lesson l ON l.id = v.lesson_id AND l.slug = 'bo-bua-sang-co-lam-dau-da-day-khong' AND v.version_no = 1
CROSS JOIN (VALUES
    (1, 'Hai nguyên nhân gây loét dạ dày, tá tràng thường gặp nhất là gì?',
        '["Vi khuẩn H. pylori và thuốc giảm đau NSAID", "Bỏ bữa sáng và ăn cay", "Căng thẳng và uống cà phê"]',
        0, 'NIDDK nêu H. pylori và NSAID là hai nguyên nhân thường gặp nhất; bỏ bữa không nằm trong số đó.'),
    (2, 'Khi vừa ăn, dạ dày tiết axit thế nào so với lúc đói?',
        '["Nhiều hơn, nhưng thức ăn đệm nên lòng dạ dày bớt chua tạm thời", "Ít hơn hẳn", "Ngừng tiết hoàn toàn"]',
        0, 'Thức ăn khởi động việc tiết axit; nó chỉ đệm axit trong một thời gian rồi xuống ruột.'),
    (3, 'Thuốc ức chế bơm proton (PPI) làm gì?',
        '["Khoá bơm axit ở tế bào viền, giúp vết loét tự lành", "Phủ một lớp keo lên vết loét", "Diệt vi khuẩn H. pylori"]',
        0, 'PPI giảm axit mạnh; diệt H. pylori cần thêm kháng sinh.'),
    (4, 'Người dạ dày khoẻ nhịn tới bữa tối thường thế nào?',
        '["Thường không sao, vì lớp nhày còn nguyên", "Chắc chắn sẽ bị loét", "An toàn vì lúc đói dạ dày ngừng tiết axit"]',
        0, 'Lúc đói dạ dày vẫn tiết axit, nhưng lớp nhày và bicarbonat che chắn nên không xót.')
) AS q (position, text, options, correct_index, explanation);
