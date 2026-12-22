-- =====================================================================
-- V5: Bài "Vì sao chất béo ăn vào không về gan ngay?" (cụm Năng lượng & trao đổi chất, bài 1).
-- Mô hình tương tác kiểu mới "route-stepper": bản đồ hai tuyến (máu / bạch huyết),
-- người đọc chọn một thành phần của bữa ăn rồi đi theo nó từng chặng.
-- Backend không cần hiểu cấu hình này (lưu jsonb, trả nguyên văn) nên không phải sửa Java.
-- Lưu ý Flyway: sau thẻ $json$ luôn xuống dòng (xem V3).
-- =====================================================================

INSERT INTO lesson (topic_id, slug, question, display_order)
SELECT id, 'vi-sao-chat-beo-khong-ve-gan-ngay', 'Vì sao chất béo ăn vào không về gan ngay?', 13
FROM topic WHERE slug = 'tieu-hoa';

INSERT INTO lesson_context (lesson_id, context_id)
SELECT l.id, c.id FROM lesson l, life_context c
WHERE l.slug = 'vi-sao-chat-beo-khong-ve-gan-ngay' AND c.slug = 'an-uong';

INSERT INTO lesson_version (lesson_id, version_no, status, teaser, short_answer, body_json, interactive_config_json, published_at)
SELECT id, 1, 'PUBLISHED',
    'Đi theo một hạt tinh bột, một mẩu đạm và một giọt dầu: hai đứa về gan trước, đứa còn lại đi đường vòng qua bạch huyết.',
    'Sau khi tiêu hoá, đường và axit amin thấm vào mao mạch máu ở ruột rồi theo tĩnh mạch cửa về gan trước. Chất béo thông thường thì khác: tế bào ruột đóng gói nó thành những hạt lớn gọi là chylomicron, quá to để chui vào mao mạch máu, nên chúng đi vào mạch bạch huyết, qua ống ngực rồi đổ vào máu ở gần tim. Vì thế cơ và mô mỡ nhận chất béo của bữa ăn trước gan.',
    $json$
[
  {
    "id": "cat-nho",
    "title": "Tiêu hoá là cắt nhỏ để lọt qua thành ruột",
    "paragraphs": [
      "Thành ruột chỉ cho phân tử nhỏ đi qua: đường đơn (như glucose), axit amin cùng các mẩu chỉ hai, ba axit amin, và với chất béo là axit béo cùng monoglyceride. Tiêu hoá là chuỗi bước cắt món ăn thành những mảnh vừa cỡ đó.",
      "Mỗi nhóm chất có bộ kéo riêng là các enzyme: amylase cắt tinh bột, pepsin rồi trypsin cắt đạm, lipase cắt chất béo. Mật từ gan không phải enzyme. Nó giống xà phòng hơn: chia giọt mỡ lớn thành vô số giọt nhỏ để lipase có chỗ bám."
    ]
  },
  {
    "id": "nga-ba",
    "title": "Ngã ba ở nhung mao ruột",
    "paragraphs": [
      "Mặt trong ruột non phủ kín nhung mao, những ngón tay li ti. Trong mỗi nhung mao có hai loại ống: một mạng mao mạch máu, và ở giữa là một mạch bạch huyết nhỏ gọi là mạch dưỡng chấp.",
      "Chất tan trong nước như đường đơn và axit amin đi vào mao mạch máu. Mọi mao mạch của ruột gom về tĩnh mạch cửa, dẫn thẳng vào gan, chưa qua tim.",
      "Axit béo chuỗi dài thì được tế bào ruột ráp lại thành chất béo, rồi đóng gói cùng cholesterol, vitamin A, D, E, K và một lớp protein thành chylomicron. Hạt này quá to để chui qua thành mao mạch máu, nhưng lọt được qua những khe rộng của mạch dưỡng chấp."
    ]
  },
  {
    "id": "duong-vong",
    "title": "Chất béo đi đường vòng",
    "paragraphs": [
      "Bạch huyết từ ruột sau bữa ăn nhiều mỡ có màu trắng đục như sữa vì chứa đầy chylomicron. Nó gom về ống ngực, ống bạch huyết lớn nhất cơ thể, chạy dọc lồng ngực rồi đổ vào tĩnh mạch lớn ở gốc cổ, ngay gần tim.",
      "Từ đó chylomicron theo máu đi khắp nơi. Trên thành mao mạch của cơ, tim và mô mỡ có enzyme lipoprotein lipase. Enzyme này cắt chất béo trong chylomicron thành axit béo để cơ đốt hoặc mô mỡ cất.",
      "Chỉ phần còn lại sau khi đã bị lấy bớt chất béo (tàn dư chylomicron) mới được gan thu nhận. Đó là lý do câu hỏi của bài này có câu trả lời là \"không về gan ngay\"."
    ]
  },
  {
    "id": "ngoai-le-mct",
    "title": "Ngoại lệ đáng biết: chất béo chuỗi trung bình",
    "paragraphs": [
      "Dầu MCT (tách từ dầu dừa, dầu cọ) gồm axit béo có chuỗi ngắn hơn chất béo thông thường. Chúng tan trong nước tốt hơn và bị lipase cắt dễ hơn, nên phần lớn đi thẳng vào mao mạch máu, theo tĩnh mạch cửa về gan giống đường và đạm. Gan đốt chúng khá nhanh.",
      "Một thí nghiệm đo trực tiếp ở chuột cho thấy không phải toàn bộ đi đường này, nên hãy hiểu \"về gan trước\" là xu hướng chính, không tuyệt đối. Đường đi khác cũng không biến MCT thành thần dược giảm mỡ: nó vẫn là chất béo và vẫn mang năng lượng."
    ]
  },
  {
    "id": "y-nghia",
    "title": "Biết điều này để làm gì?",
    "bullets": [
      "Vitamin A, D, E, K đi cùng chất béo, nên cần có chút chất béo trong bữa ăn và cần mật để hấp thụ tốt. Ăn rau có dầu hoặc mỡ giúp hấp thụ các vitamin này tốt hơn ăn rau luộc không.",
      "Gan là trạm kiểm soát đầu tiên cho đường và axit amin: nó giữ lại một phần, cất thành glycogen hoặc dùng để tạo protein của máu, trước khi phần còn lại vào máu chung.",
      "Chất béo của bữa ăn tới cơ và mô mỡ trước gan. Cơ thể đốt hay cất phần chất béo đó tuỳ trạng thái lúc ấy, sẽ được giải thích ở bài \"Lúc nào cơ thể đốt đường, lúc nào đốt mỡ?\"."
    ]
  },
  {
    "id": "ghi-nho",
    "title": "Ghi nhớ nhanh",
    "bullets": [
      "Tinh bột → glucose và đạm → axit amin: vào mao mạch máu, theo tĩnh mạch cửa về gan trước.",
      "Chất béo thông thường → chylomicron: vào mạch bạch huyết, qua ống ngực, đổ vào máu gần tim, chưa qua gan.",
      "Cơ và mô mỡ lấy chất béo trước nhờ lipoprotein lipase; gan nhận phần còn lại.",
      "Chất béo chuỗi trung bình (MCT) là ngoại lệ: phần lớn về gan qua tĩnh mạch cửa."
    ]
  }
]$json$::jsonb,
    $json$
{
  "type": "route-stepper",
  "diagram": "digestion-routes",
  "title": "Đi theo một thành phần của bữa ăn",
  "tracers": [
    {
      "id": "tinh-bot",
      "label": "Tinh bột",
      "example": "cơm, bánh mì",
      "route": "blood",
      "steps": [
        { "node": "mouth", "title": "Miệng: bắt đầu cắt", "text": "Nhai nghiền miếng ăn nhỏ ra. Amylase trong nước bọt bắt đầu cắt chuỗi tinh bột dài thành những đoạn ngắn hơn." },
        { "node": "stomach", "title": "Dạ dày: tạm dừng", "text": "Axit dạ dày làm amylase của nước bọt ngừng hoạt động. Tinh bột gần như phải chờ tới khi xuống ruột non mới được cắt tiếp." },
        { "node": "intestine", "title": "Ruột non: thành đường đơn", "text": "Amylase của tuỵ cắt tiếp, rồi enzyme gắn trên bề mặt tế bào ruột cắt nốt thành đường đơn như glucose. Glucose qua tế bào ruột, thấm vào mao mạch máu trong nhung mao." },
        { "node": "portal", "title": "Tĩnh mạch cửa: thẳng về gan", "text": "Mọi mao mạch máu của ruột gom về tĩnh mạch cửa. Máu giàu glucose đi thẳng vào gan, chưa qua tim." },
        { "node": "liver", "title": "Gan: trạm kiểm soát đầu tiên", "text": "Gan giữ lại một phần glucose và cất thành glycogen để dùng giữa các bữa. Phần còn lại đi tiếp vào máu chung." },
        { "node": "heart", "title": "Tim: phân phối", "text": "Máu từ gan về tim và được bơm đi khắp cơ thể." },
        { "node": "body", "title": "Các mô: dùng ngay hoặc cất", "text": "Não dùng glucose liên tục. Cơ lấy glucose để dùng ngay hoặc cất thành glycogen trong cơ, nhất là khi có tín hiệu insulin sau bữa ăn." }
      ]
    },
    {
      "id": "dam",
      "label": "Chất đạm",
      "example": "thịt, trứng, đậu",
      "route": "blood",
      "steps": [
        { "node": "mouth", "title": "Miệng: chỉ nghiền", "text": "Ở miệng chưa có enzyme cắt đạm đáng kể. Nhai chỉ chia nhỏ miếng ăn để dạ dày làm việc dễ hơn." },
        { "node": "stomach", "title": "Dạ dày: bắt đầu cắt", "text": "Axit làm phân tử protein duỗi ra và bật enzyme pepsin. Pepsin cắt chuỗi protein dài thành những đoạn ngắn hơn." },
        { "node": "intestine", "title": "Ruột non: thành axit amin", "text": "Enzyme của tuỵ như trypsin và enzyme trên bề mặt tế bào ruột cắt tiếp thành axit amin và các mẩu hai, ba axit amin. Tế bào ruột hấp thụ, cắt nốt, rồi đưa axit amin vào mao mạch máu." },
        { "node": "portal", "title": "Tĩnh mạch cửa: thẳng về gan", "text": "Giống glucose, axit amin theo tĩnh mạch cửa vào gan trước." },
        { "node": "liver", "title": "Gan: dùng một phần", "text": "Gan dùng axit amin để tạo các protein của máu (ví dụ albumin) và điều phối lượng axit amin đi tiếp." },
        { "node": "heart", "title": "Tim: phân phối", "text": "Axit amin theo máu về tim rồi đi khắp cơ thể." },
        { "node": "body", "title": "Các mô: xây và sửa", "text": "Cơ và mọi tế bào lấy axit amin để xây và sửa protein của chính mình. Cơ thể không có kho riêng để dự trữ axit amin như glycogen hay mỡ." }
      ]
    },
    {
      "id": "chat-beo",
      "label": "Chất béo thông thường",
      "example": "dầu ăn, mỡ, bơ",
      "route": "lymph",
      "steps": [
        { "node": "mouth", "title": "Miệng: gần như chưa đổi", "text": "Chất béo không tan trong nước nên nước bọt hầu như chưa tác động được." },
        { "node": "stomach", "title": "Dạ dày: cắt một ít", "text": "Lipase ở dạ dày cắt được một phần nhỏ. Dạ dày nhào trộn làm mỡ vỡ thành giọt." },
        { "node": "intestine", "title": "Ruột non: mật và lipase", "text": "Mật từ gan như xà phòng, chia giọt mỡ lớn thành giọt nhỏ. Lipase của tuỵ cắt chất béo thành axit béo và monoglyceride, gom trong những hạt siêu nhỏ gọi là micelle để chạm tới tế bào ruột." },
        { "node": "lymph", "title": "Đóng gói thành chylomicron", "text": "Trong tế bào ruột, axit béo được ráp lại thành chất béo rồi đóng gói cùng cholesterol, vitamin A, D, E, K và protein thành chylomicron. Hạt này quá to để vào mao mạch máu nhưng lọt qua khe rộng của mạch bạch huyết." },
        { "node": "duct", "title": "Ống ngực: đường vòng", "text": "Bạch huyết chứa đầy chylomicron có màu trắng đục như sữa. Nó gom về ống ngực, ống bạch huyết lớn nhất, chạy dọc lồng ngực." },
        { "node": "heart", "title": "Vào máu gần tim, chưa qua gan", "text": "Ống ngực đổ vào tĩnh mạch lớn ở gốc cổ, gần tim. Chất béo vào máu chung mà chưa đi qua gan." },
        { "node": "body", "title": "Cơ và mô mỡ lấy trước", "text": "Enzyme lipoprotein lipase trên thành mao mạch của cơ, tim và mô mỡ cắt chylomicron, lấy axit béo để đốt hoặc cất." },
        { "node": "liver", "title": "Phần còn lại mới về gan", "text": "Khi đã bị lấy bớt chất béo, phần còn lại của chylomicron (tàn dư) mới được gan thu nhận." }
      ]
    },
    {
      "id": "mct",
      "label": "Dầu MCT",
      "example": "chất béo chuỗi trung bình",
      "route": "blood",
      "steps": [
        { "node": "mouth", "title": "Miệng: gần như chưa đổi", "text": "Như mọi chất béo, ở miệng hầu như chưa có gì xảy ra." },
        { "node": "stomach", "title": "Dạ dày: cắt dễ hơn", "text": "Lipase cắt chất béo chuỗi trung bình dễ hơn chuỗi dài, nên một phần đã được cắt từ đây." },
        { "node": "intestine", "title": "Ruột non: không cần đóng gói", "text": "Axit béo chuỗi trung bình ngắn hơn và tan trong nước tốt hơn. Phần lớn đi qua tế bào ruột vào thẳng mao mạch máu, không cần thành chylomicron." },
        { "node": "portal", "title": "Tĩnh mạch cửa: như đường và đạm", "text": "Vì vào mao mạch máu, chúng theo tĩnh mạch cửa về gan trước." },
        { "node": "liver", "title": "Gan đốt khá nhanh", "text": "Phần lớn được gan đốt khá nhanh. Đo trực tiếp ở chuột thấy vẫn có một phần đi đường bạch huyết, nên đây là xu hướng chính, không tuyệt đối." }
      ]
    }
  ],
  "sort": {
    "prompt": "Mỗi chất vào máu bằng đường nào? Chọn một chất rồi chọn đường, hoặc kéo thả.",
    "bins": [
      { "id": "blood", "label": "Mao mạch máu → tĩnh mạch cửa → gan" },
      { "id": "lymph", "label": "Bạch huyết → ống ngực → máu gần tim" }
    ],
    "items": [
      { "id": "glucose", "label": "Glucose", "bin": "blood", "why": "Đường đơn tan trong nước, thấm thẳng vào mao mạch máu." },
      { "id": "axit-amin", "label": "Axit amin", "bin": "blood", "why": "Tan trong nước, đi cùng đường với glucose về gan." },
      { "id": "vitamin-c", "label": "Vitamin C", "bin": "blood", "why": "Vitamin tan trong nước được hấp thụ thẳng vào máu." },
      { "id": "dau-an", "label": "Chất béo từ dầu ăn", "bin": "lymph", "why": "Được đóng gói thành chylomicron, quá to để vào mao mạch máu." },
      { "id": "vitamin-d", "label": "Vitamin D", "bin": "lymph", "why": "Tan trong dầu, đi cùng chất béo trong chylomicron." },
      { "id": "cholesterol", "label": "Cholesterol từ thức ăn", "bin": "lymph", "why": "Được đóng gói chung vào chylomicron." },
      { "id": "mct", "label": "Axit béo chuỗi trung bình", "bin": "blood", "why": "Ngoại lệ của chất béo: phần lớn đi thẳng tĩnh mạch cửa về gan." }
    ]
  },
  "note": "Sơ đồ rút gọn dạng bản đồ tuyến, không theo vị trí hay tỉ lệ thật của cơ quan. Mỗi tuyến chỉ hướng đi chính; trong cơ thể luôn có ngoại lệ nhỏ."
}$json$::jsonb,
    now()
FROM lesson WHERE slug = 'vi-sao-chat-beo-khong-ve-gan-ngay';

UPDATE lesson l SET current_published_version_id = v.id
FROM lesson_version v
WHERE v.lesson_id = l.id AND l.slug = 'vi-sao-chat-beo-khong-ve-gan-ngay' AND v.version_no = 1;

INSERT INTO source (lesson_version_id, position, title, publisher, url)
SELECT v.id, s.position, s.title, s.publisher, s.url
FROM lesson_version v
JOIN lesson l ON l.id = v.lesson_id AND l.slug = 'vi-sao-chat-beo-khong-ve-gan-ngay' AND v.version_no = 1
CROSS JOIN (VALUES
    (1, 'Physiology, Digestion', 'StatPearls, NCBI Bookshelf', 'https://www.ncbi.nlm.nih.gov/books/NBK544242/'),
    (2, 'Anatomy, Lymphatic System', 'StatPearls, NCBI Bookshelf', 'https://www.ncbi.nlm.nih.gov/books/NBK513247/'),
    (3, 'Emerging Role of Lymphatics in the Regulation of Intestinal Lipid Mobilization', 'Frontiers in Physiology (2020)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7000543'),
    (4, 'Biochemistry, Lipoprotein Lipase', 'StatPearls, NCBI Bookshelf', 'https://www.ncbi.nlm.nih.gov/books/NBK537040/'),
    (5, 'Biochemistry, Fat Soluble Vitamins', 'StatPearls, NCBI Bookshelf', 'https://www.ncbi.nlm.nih.gov/books/NBK534869/'),
    (6, 'Protein Uptake, Absorption, Transport and Liver Uptake', 'Intermediate Nutrition (Lindshield), LibreTexts', 'https://med.libretexts.org/Bookshelves/Nutrition/Intermediate_Nutrition_(Lindshield)/04%3A_Macronutrient_Uptake_Absorption_and_Transport/4.06%3A_Protein_Uptake_Absorption_Transport_and_Liver_Uptake'),
    (7, 'Medium chain fatty acid metabolism and energy expenditure: obesity treatment implications', 'Bài tổng quan, PubMed', 'https://pubmed.ncbi.nlm.nih.gov/9570335/'),
    (8, 'Lymphatic absorption of glucose and fatty acids as determined by direct measurement', 'Nghiên cứu trên chuột, PubMed', 'https://pubmed.ncbi.nlm.nih.gov/10022140/'),
    (9, 'Mechanisms of digestion and absorption of dietary vitamin A', 'Annual Review of Nutrition (2005), PubMed', 'https://pubmed.ncbi.nlm.nih.gov/16011460/')
) AS s (position, title, publisher, url);

INSERT INTO quiz_question (lesson_version_id, position, text, options_json, correct_index, explanation)
SELECT v.id, q.position, q.text, q.options::jsonb, q.correct_index, q.explanation
FROM lesson_version v
JOIN lesson l ON l.id = v.lesson_id AND l.slug = 'vi-sao-chat-beo-khong-ve-gan-ngay' AND v.version_no = 1
CROSS JOIN (VALUES
    (1, 'Vì sao chylomicron không đi vào mao mạch máu ở ruột?',
        '["Vì chúng quá to để chui qua thành mao mạch máu", "Vì gan ra lệnh chặn chúng lại", "Vì máu không chở được chất béo"]',
        0, 'Chylomicron là hạt lớn; chúng chỉ lọt qua những khe rộng của mạch bạch huyết trong nhung mao ruột.'),
    (2, 'Sau bữa cơm, glucose từ ruột tới cơ quan nào đầu tiên?',
        '["Tim", "Gan", "Não"]',
        1, 'Mao mạch máu của ruột gom về tĩnh mạch cửa, dẫn thẳng vào gan trước khi về tim.'),
    (3, 'Ăn rau kèm một chút dầu giúp hấp thụ tốt hơn nhóm chất nào?',
        '["Vitamin C", "Vitamin A, D, E, K", "Axit amin"]',
        1, 'Vitamin A, D, E, K tan trong dầu, được hấp thụ cùng chất béo trong micelle rồi đóng gói vào chylomicron.')
) AS q (position, text, options, correct_index, explanation);
