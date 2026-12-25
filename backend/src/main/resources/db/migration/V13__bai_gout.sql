-- =====================================================================
-- V13: Bài "Gout thật ra là gì, và chữa thế nào cho đúng?" (cụm Cơ, xương, khớp).
-- Hình tương tác kiểu mới "urate-balance": bể urate với hai nguồn vào (cơ thể tự sinh ~2/3,
-- thức ăn ~1/3) và hai đường ra (thận ~2/3, ruột ~1/3) theo StatPearls; hai vạch: bão hoà 6,8 mg/dL
-- (khoảng 405 µmol/L) và mục tiêu điều trị < 6 mg/dL (khoảng 360 µmol/L) theo ACR 2020.
-- Mức gốc 5,4 mg/dL, hệ số thận thải kém và mức tác động của từng món là minh hoạ; độ lớn được giữ nhỏ
-- vì chế độ ăn giải thích rất ít khác biệt urate giữa người với người (Major 2018). Chú thích hình ghi rõ.
-- Nguồn: 5 nguồn chính (CLAUDE.md); nghiên cứu phụ ghi tên tác giả và năm ngay trong bài.
-- Lưu ý Flyway: sau thẻ $json$ luôn xuống dòng (xem V3). Trong JSON dùng ngoặc kép cong “ ” cho trích dẫn.
-- =====================================================================

INSERT INTO lesson (topic_id, slug, question, display_order)
SELECT id, 'gout-that-ra-la-gi-va-chua-the-nao', 'Gout thật ra là gì, và chữa thế nào cho đúng?', 20
FROM topic WHERE slug = 'co-xuong';

INSERT INTO lesson_context (lesson_id, context_id)
SELECT l.id, c.id FROM lesson l, life_context c
WHERE l.slug = 'gout-that-ra-la-gi-va-chua-the-nao' AND c.slug = 'an-uong';

INSERT INTO lesson_version (lesson_id, version_no, status, teaser, short_answer, body_json, interactive_config_json, published_at)
SELECT id, 1, 'PUBLISHED',
    'Xem urate như nước trong bể: chỉnh thận, món ăn, thuốc và xem khi nào tinh thể kết tủa ở ngón chân cái, khi nào tan, và vì sao thuốc chống viêm chỉ dập cơn.',
    'Gout là bệnh của tinh thể urate. Urate tan trong máu khắp cơ thể; khi vượt khoảng 6,8 mg/dL (khoảng 405 µmol/L) thì không tan hết nữa và kết tủa thành tinh thể hình kim, hay gặp nhất ở khớp ngón chân cái vì chỗ đó mát hơn. Cơn đau là lúc hệ miễn dịch tấn công đám tinh thể này. Phần lớn người urate cao là do thận thải kém (gen di truyền chiếm phần lớn), thức ăn chỉ góp phần nhỏ. Thủ phạm trong ăn uống là purin từ thịt, nội tạng, hải sản, cùng bia và đồ uống ngọt; tổng lượng đạm thì không. Điều trị chuẩn gồm hai việc khác nhau: dập cơn bằng thuốc chống viêm, và hạ urate lâu dài (allopurinol, chỉnh liều tới dưới 6 mg/dL) để tinh thể tan dần.',
    $json$
[
  {
    "id": "nguon-urate",
    "title": "Urate từ đâu ra, đi đâu",
    "paragraphs": [
      "Urate (axit uric) là chất thải cuối cùng khi cơ thể phân giải purin, một thành phần của ADN, ARN và ATP trong mọi tế bào. Khoảng hai phần ba lượng urate mỗi ngày do chính cơ thể sinh ra khi tế bào cũ được thay mới; chỉ khoảng một phần ba đến từ purin trong thức ăn.",
      "Đường ra cũng chia tương tự: khoảng hai phần ba qua thận vào nước tiểu, một phần ba qua ruột. Người không có enzym uricase để phân giải urate tiếp như phần lớn động vật có vú, nên urate trong máu người vốn đã cao hơn.",
      "Ở phần lớn người urate cao, vấn đề nằm ở đường ra: thận thải kém. Trong một phân tích gộp hàng chục nghìn người, gen giải thích khoảng 24% khác biệt urate giữa người với người, còn cả chế độ ăn chưa tới 1% (Major 2018)."
    ]
  },
  {
    "id": "tinh-the",
    "title": "Gout là tinh thể, không phải urate trôi xuống ngón chân",
    "paragraphs": [
      "Cách hiểu “thận không lọc được nên urate tích ở ngón chân” đúng một nửa. Urate thừa không trôi về một chỗ: nó tan trong máu và dịch khắp cơ thể, như đường tan trong nước. Tới khoảng 6,8 mg/dL (khoảng 405 µmol/L, đơn vị phiếu xét nghiệm ở Việt Nam hay dùng) thì dịch cơ thể bão hoà, urate bắt đầu kết tủa thành tinh thể hình kim.",
      "Tinh thể hay hình thành ở chỗ lạnh và ít mạch máu: nhiệt độ thấp làm urate khó tan hơn. Vì vậy khớp ngón chân cái, xa tim nhất, thường là chỗ đầu tiên. Tinh thể có thể nằm im nhiều năm; cơn gout là lúc hệ miễn dịch phát hiện và tấn công chúng, gây sưng, nóng, đỏ, đau dữ dội.",
      "Urate cao chưa chắc thành gout: phần lớn người tăng urate máu (khoảng 85-90%) không có triệu chứng."
    ]
  },
  {
    "id": "muc-do",
    "title": "Các mức độ",
    "bullets": [
      "Tăng urate máu không triệu chứng: urate cao nhưng chưa có cơn. Chưa cần thuốc hạ urate nếu không có lý do khác.",
      "Cơn gout cấp: thường một khớp, hay là ngón chân cái, sưng đỏ, đau dữ dội, tự lui sau vài ngày tới vài tuần.",
      "Giữa các cơn: hết đau nhưng tinh thể vẫn còn trong khớp; không hạ urate thì cơn sau thường đến sớm hơn, nhiều khớp hơn.",
      "Gout mạn: tinh thể kết thành hạt tophi dưới da, quanh khớp; hỏng khớp thấy trên phim; có thể kèm sỏi thận."
    ]
  },
  {
    "id": "dam-bi-oan",
    "title": "Thịt đỏ, hải sản và chuyện đạm bị “đổ oan”",
    "paragraphs": [
      "Nhận định này đúng. Nghiên cứu theo dõi 47.150 nam giới trong 12 năm (Choi, NEJM 2004) thấy nhóm ăn nhiều thịt nhất có nguy cơ gout cao hơn khoảng 41%, nhiều hải sản nhất cao hơn khoảng 51%. Nhưng tổng lượng đạm và rau giàu purin (đậu, nấm, súp lơ…) không làm tăng nguy cơ; nhóm uống nhiều sữa nhất còn giảm khoảng 44%.",
      "Vậy thủ phạm là purin từ thịt, nội tạng và hải sản, không phải bản thân đạm. Đạm từ đậu, trứng, sữa không làm tăng nguy cơ.",
      "Hai thứ hay bị bỏ quên là bia và đồ uống ngọt. Fructose trong nước ngọt, trà sữa làm gan sinh thêm urate: uống từ 2 lon nước ngọt có đường mỗi ngày tăng nguy cơ gout khoảng 85%, nước ngọt không đường thì không (Choi, BMJ 2008).",
      "Dù vậy, như phần trên, ăn uống chỉ giải thích phần nhỏ mức urate. Ăn kiêng giúp, nhưng hiếm khi đủ để đưa người đã bị gout xuống dưới mục tiêu."
    ]
  },
  {
    "id": "dieu-tri",
    "title": "Điều trị chuẩn: dập lửa và rút nước là hai việc khác nhau",
    "paragraphs": [
      "Dập cơn (dập lửa): colchicine, thuốc chống viêm không steroid (NSAID) hoặc corticoid, dùng càng sớm càng tốt; chườm lạnh giúp đỡ đau. Các thuốc này làm cơn lui nhưng không hạ urate, tinh thể vẫn còn.",
      "Hạ urate lâu dài (rút nước): theo Hội Thấp khớp học Hoa Kỳ (ACR 2020), nên dùng thuốc hạ urate khi có từ 2 cơn mỗi năm, có hạt tophi hoặc khớp đã tổn thương trên phim; cân nhắc ngay sau cơn đầu nếu có bệnh thận từ giai đoạn 3, urate trên 9 mg/dL hoặc sỏi thận.",
      "Allopurinol là lựa chọn đầu tay: bắt đầu liều thấp (không quá 100 mg/ngày, thấp hơn nếu bệnh thận), tăng dần mỗi 2-5 tuần theo xét nghiệm cho tới khi urate dưới 6 mg/dL rồi giữ ở đó. Đây là chiến lược “điều trị theo đích”. Trong 3-6 tháng đầu uống kèm thuốc chống viêm liều thấp để phòng cơn, vì urate tụt nhanh làm tinh thể bong ra và dễ gây cơn. Có thể bắt đầu ngay trong cơn nếu đang dùng thuốc chống viêm.",
      "Tinh thể tan chậm, tính bằng tháng tới năm; urate càng thấp tan càng nhanh (Perez-Ruiz 2002). Vì vậy thuốc thường phải dùng lâu dài: ngừng thuốc thì urate dâng lại và tinh thể lại hình thành."
    ]
  },
  {
    "id": "nguoi-viet",
    "title": "Người Việt cần biết trước khi dùng allopurinol",
    "paragraphs": [
      "Allopurinol an toàn với đa số người, nhưng hiếm khi gây dị ứng da nặng (hội chứng Stevens-Johnson, hoại tử thượng bì nhiễm độc) có thể tử vong. Nguy cơ này gắn mạnh với gen HLA-B*58:01, gen phổ biến ở người Đông Nam Á; ở nhóm chứng người Kinh trong một nghiên cứu tại TP.HCM, tần suất là khoảng 7% (2020). ACR khuyên xét nghiệm gen này trước khi dùng allopurinol cho người gốc Đông Nam Á.",
      "Vì vậy không tự mua allopurinol, và báo bác sĩ ngay nếu nổi ban, sốt trong những tháng đầu dùng thuốc."
    ]
  },
  {
    "id": "loi-song",
    "title": "Lối sống: có ích, nhưng không thay thuốc",
    "paragraphs": [
      "ACR 2020 khuyên hạn chế rượu bia, hạn chế purin, hạn chế đồ uống nhiều fructose và giảm cân nếu thừa cân; các khuyến nghị này có mức bằng chứng thấp và không thay cho thuốc hạ urate khi đã có chỉ định. Một số thuốc khác cũng làm tăng urate, như thuốc lợi tiểu; bác sĩ có thể cân nhắc đổi thuốc."
    ]
  },
  {
    "id": "tom-tat",
    "title": "Tóm tắt",
    "bullets": [
      "Urate khoảng 2/3 do cơ thể tự sinh, 1/3 từ thức ăn; phần lớn người urate cao là do thận thải kém.",
      "Trên khoảng 6,8 mg/dL (khoảng 405 µmol/L) urate kết tinh, hay ở ngón chân cái vì chỗ đó mát.",
      "Thủ phạm trong ăn uống là purin từ thịt, nội tạng, hải sản, cùng bia và đồ uống ngọt; tổng lượng đạm thì không.",
      "Dập cơn: colchicine, NSAID, corticoid. Chữa gốc: allopurinol tăng liều tới dưới 6 mg/dL, dùng lâu dài.",
      "Người Việt nên hỏi bác sĩ về xét nghiệm gen HLA-B*58:01 trước khi dùng allopurinol."
    ]
  }
]$json$::jsonb,
    $json$
{
  "type": "urate-balance",
  "title": "Bể urate",
  "scale": {
    "max": 10, "saturation": 6.8, "target": 6, "base": 5.4, "targetReach": 5.2,
    "saturationLabel": "6,8 bão hoà", "targetLabel": "6,0 mục tiêu"
  },
  "flows": { "endogenous": 0.67, "diet": 0.33, "kidney": 0.67, "gut": 0.33 },
  "kidneys": [
    { "id": "normal", "label": "Bình thường", "factor": 1 },
    { "id": "weak", "label": "Thải kém (gen, thuốc lợi tiểu, bệnh thận)", "factor": 0.65 }
  ],
  "foods": [
    { "id": "thit-hai-san", "label": "Nhiều thịt đỏ, nội tạng, hải sản", "production": 0.1 },
    { "id": "bia", "label": "Bia, rượu", "production": 0.1 },
    { "id": "nuoc-ngot", "label": "Nước ngọt, trà sữa", "production": 0.08 },
    { "id": "sua", "label": "Sữa ít béo", "production": -0.05 },
    { "id": "dam-thuc-vat", "label": "Nhiều đạm từ đậu, trứng", "production": 0, "note": "Đạm từ đậu, trứng, sữa không làm tăng nguy cơ gout (Choi, NEJM 2004): đạm bị đổ oan." }
  ],
  "treatments": [
    { "id": "none", "label": "Không dùng", "how": "Không dùng thuốc hạ urate.", "productionFactor": 1 },
    { "id": "start", "label": "Allopurinol liều thấp", "how": "Allopurinol giảm lượng urate cơ thể sinh ra. Bắt đầu liều thấp để giảm nguy cơ dị ứng và cơn bùng, kèm thuốc chống viêm phòng cơn 3-6 tháng. Liều khởi đầu thường chưa đủ tới mục tiêu.", "productionFactor": 0.88 },
    { "id": "target", "label": "Allopurinol chỉnh tới mục tiêu", "how": "Tăng liều mỗi 2-5 tuần theo xét nghiệm cho tới khi urate dưới 6 mg/dL, rồi duy trì lâu dài.", "productionFactor": 1, "toTarget": true }
  ],
  "verdicts": {
    "urate": {
      "above": { "title": "Vượt ngưỡng bão hoà", "text": "Dịch cơ thể không hoà tan hết urate nữa: tinh thể kết tủa, nhất là ở khớp mát như ngón chân cái." },
      "between": { "title": "Dưới bão hoà, chưa tới mục tiêu", "text": "Tinh thể mới khó hình thành, nhưng tinh thể cũ chưa tan. ACR đặt mục tiêu dưới 6 mg/dL (khoảng 360 µmol/L) để chúng tan dần." },
      "below": { "title": "Dưới mục tiêu 6 mg/dL", "text": "Máu đủ “khát” để kéo urate từ tinh thể ra lại: không có tinh thể mới, tinh thể cũ tan dần." }
    },
    "crystals": {
      "growing": { "title": "Tinh thể đang tích thêm", "text": "Càng nhiều tinh thể, cơn càng dễ đến; lâu dần thành hạt tophi và hỏng khớp." },
      "stable": { "title": "Tinh thể đứng yên", "text": "Không lớn thêm nhiều nhưng vẫn nằm đó; một cú thay đổi (bữa nhậu, mất nước, urate dao động) có thể gây cơn." },
      "dissolving": { "title": "Tinh thể tan dần, tính bằng tháng tới năm", "text": "Urate càng thấp, tinh thể tan càng nhanh. Ngừng thuốc thì bể dâng lại và tinh thể lại hình thành." }
    },
    "flare": {
      "none": { "title": "Không có cơn", "text": "Tinh thể có thể nằm im nhiều năm mà không đau." },
      "burning": { "title": "Cơn gout: miễn dịch tấn công tinh thể", "text": "Khớp sưng, nóng, đỏ, đau dữ dội. Cơn tự lui sau vài ngày tới vài tuần, nhưng tinh thể vẫn còn." },
      "calmed": { "title": "Thuốc chống viêm dập lửa, không rút nước", "text": "Colchicine, NSAID hoặc corticoid làm cơn lui nhanh, dùng càng sớm càng tốt. Chúng không hạ urate: mực nước trong bể không đổi." }
    }
  },
  "caption": "Hai vạch 6,8 và 6,0 mg/dL theo tài liệu; mực nước, độ to của ống và tác động của từng món là minh hoạ để so sánh, không phải số đo của một người cụ thể. Món ăn được vẽ tác động nhỏ vì chế độ ăn giải thích rất ít khác biệt urate (Major 2018)."
}$json$::jsonb,
    now()
FROM lesson WHERE slug = 'gout-that-ra-la-gi-va-chua-the-nao';

UPDATE lesson l SET current_published_version_id = v.id
FROM lesson_version v
WHERE v.lesson_id = l.id AND l.slug = 'gout-that-ra-la-gi-va-chua-the-nao' AND v.version_no = 1;

INSERT INTO source (lesson_version_id, position, title, publisher, url)
SELECT v.id, s.position, s.title, s.publisher, s.url
FROM lesson_version v
JOIN lesson l ON l.id = v.lesson_id AND l.slug = 'gout-that-ra-la-gi-va-chua-the-nao' AND v.version_no = 1
CROSS JOIN (VALUES
    (1, '2020 American College of Rheumatology Guideline for the Management of Gout', 'Arthritis Care & Research (2020), PubMed', 'https://pubmed.ncbi.nlm.nih.gov/32391934/'),
    (2, 'Gout (Seminar, Dalbeth và cộng sự)', 'The Lancet (2021), PubMed', 'https://pubmed.ncbi.nlm.nih.gov/33798500/'),
    (3, 'Hyperuricemia', 'StatPearls, NCBI Bookshelf', 'https://www.ncbi.nlm.nih.gov/books/NBK459218/'),
    (4, 'Purine-rich foods, dairy and protein intake, and the risk of gout in men (Choi và cộng sự)', 'New England Journal of Medicine (2004), PubMed', 'https://pubmed.ncbi.nlm.nih.gov/15014182/'),
    (5, 'Evaluation of the diet wide contribution to serum urate levels: meta-analysis of population based cohorts (Major và cộng sự)', 'BMJ (2018), PubMed', 'https://pubmed.ncbi.nlm.nih.gov/30305269/')
) AS s (position, title, publisher, url);

INSERT INTO quiz_question (lesson_version_id, position, text, options_json, correct_index, explanation)
SELECT v.id, q.position, q.text, q.options::jsonb, q.correct_index, q.explanation
FROM lesson_version v
JOIN lesson l ON l.id = v.lesson_id AND l.slug = 'gout-that-ra-la-gi-va-chua-the-nao' AND v.version_no = 1
CROSS JOIN (VALUES
    (1, 'Urate bắt đầu kết tinh khi vượt khoảng mức nào?',
        '["6,8 mg/dL (khoảng 405 µmol/L)", "3 mg/dL", "12 mg/dL"]',
        0, '6,8 mg/dL là điểm bão hoà của urate trong dịch cơ thể; trên mức này tinh thể bắt đầu kết tủa.'),
    (2, 'Theo nghiên cứu NEJM 2004, thứ nào không làm tăng nguy cơ gout?',
        '["Tổng lượng đạm và rau giàu purin", "Thịt", "Hải sản"]',
        0, 'Thịt và hải sản làm tăng nguy cơ; tổng lượng đạm và rau giàu purin thì không, sữa còn làm giảm.'),
    (3, 'Colchicine hay NSAID trong cơn gout làm gì?',
        '["Dập viêm, không hạ urate", "Làm tan tinh thể", "Chữa khỏi gout"]',
        0, 'Thuốc chống viêm dập cơn; muốn tinh thể tan phải hạ urate lâu dài.'),
    (4, 'Khi dùng thuốc hạ urate, ACR 2020 đặt mục tiêu urate là bao nhiêu?',
        '["Dưới 6 mg/dL", "Dưới 8 mg/dL", "Chỉ cần hết đau là đủ"]',
        0, 'Chiến lược điều trị theo đích: tăng liều tới khi urate dưới 6 mg/dL (khoảng 360 µmol/L).')
) AS q (position, text, options, correct_index, explanation);
