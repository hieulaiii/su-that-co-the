-- =====================================================================
-- V7: Chủ đề mới "Năng lượng và trao đổi chất" + bài "Lúc nào cơ thể đốt đường, lúc nào đốt mỡ?"
-- (cụm Năng lượng, bài 2: bài 1 nói chuyện NẠP vào, bài này nói chuyện NHẢ năng lượng ra).
-- Mô hình tương tác kiểu mới "state-panel": chọn một trạng thái (vừa ăn, nhịn, chạy...) và xem
-- từng cơ quan đốt gì, nhả gì vào máu, cất gì; hormone nào tăng, giảm.
-- Chỉ dùng hướng tăng/giảm và "nguồn chính / có dùng", không ghi con số nào chưa có nguồn.
-- Lưu ý Flyway: sau thẻ $json$ luôn xuống dòng (xem V3).
-- =====================================================================

INSERT INTO topic (slug, name, display_order) VALUES ('nang-luong', 'Năng lượng và trao đổi chất', 9);

INSERT INTO lesson (topic_id, slug, question, display_order)
SELECT id, 'luc-nao-co-the-dot-duong-luc-nao-dot-mo', 'Lúc nào cơ thể đốt đường, lúc nào đốt mỡ?', 14
FROM topic WHERE slug = 'nang-luong';

INSERT INTO lesson_context (lesson_id, context_id)
SELECT l.id, c.id FROM lesson l, life_context c
WHERE l.slug = 'luc-nao-co-the-dot-duong-luc-nao-dot-mo' AND c.slug IN ('an-uong', 'van-dong');

INSERT INTO lesson_version (lesson_id, version_no, status, teaser, short_answer, body_json, interactive_config_json, published_at)
SELECT id, 1, 'PUBLISHED',
    'Chọn vừa ăn xong, nhịn qua đêm, nhịn nhiều ngày, chạy nhẹ, tập khi đói lâu, chạy nặng hay nước rút, rồi xem từng cơ quan đổi nhiên liệu thế nào.',
    'Cơ thể luôn đốt cả đường lẫn mỡ, chỉ có tỉ lệ thay đổi. Sau bữa ăn insulin tăng: cơ thể ưu tiên dùng glucose và cất phần dư vào kho. Khi nhịn, insulin giảm và glucagon tăng: gan nhả đường cho não, còn cơ và tim chuyển sang đốt mỡ. Khi vận động, cường độ quyết định: nhẹ và vừa thì mỡ là nguồn chính, càng nặng thì càng dựa vào glycogen, còn vài giây gắng sức tối đa thì dựa vào phosphocreatine.',
    $json$
[
  {
    "id": "ba-loai-nhien-lieu",
    "title": "Ba loại tiền năng lượng",
    "paragraphs": [
      "Hãy hình dung cơ thể có ba loại tiền. Glucose trong máu và glycogen (dạng cất của glucose ở gan và cơ) giống tiền trong ví: dùng ngay được nhưng không nhiều. Mỡ dự trữ giống tài khoản tiết kiệm: rất lớn nhưng rút ra chậm hơn. Phosphocreatine trong cơ giống pin dự phòng: tiếp năng lượng cực nhanh nhưng chỉ đủ vài giây.",
      "Ngoài ra còn thể ceton: gan làm ra chúng từ axit béo khi nhịn đói lâu. Đó là cách đổi tiền tiết kiệm (mỡ) sang loại tiền mà não dùng được, vì não hầu như không đốt trực tiếp axit béo."
    ]
  },
  {
    "id": "hormone-cong-tac",
    "title": "Hormone là công tắc, enzyme là người làm",
    "paragraphs": [
      "Insulin là tín hiệu \"đang dư, hãy cất\": giúp cơ nhận glucose, giúp gan cất glycogen, và hãm việc phân giải mỡ ở mô mỡ. Insulin cũng ức chế gan tạo đường mới.",
      "Glucagon là tín hiệu ngược lại cho gan: \"máu sắp thiếu đường, hãy nhả ra\". Gan phá glycogen và tạo đường mới từ axit amin, glycerol.",
      "Adrenaline và noradrenaline là tín hiệu huy động khi vận động hay căng thẳng. Ở tế bào mỡ, chúng bật enzyme HSL (hormone-sensitive lipase) để cắt mỡ thành axit béo; insulin thì tắt enzyme này. HSL không phải hormone: nó là \"chiếc kéo\", còn hormone là người ra lệnh cầm kéo."
    ]
  },
  {
    "id": "khi-nhin",
    "title": "Khi nhịn: đường dành cho não, mỡ cho phần còn lại",
    "paragraphs": [
      "Vài giờ đầu sau bữa ăn, gan nhả glucose chủ yếu bằng cách phá glycogen. Nhịn lâu hơn, gan tạo đường mới ngày càng nhiều. Trong lúc đó, cơ và tim chuyển sang đốt axit béo để dành glucose cho não và hồng cầu.",
      "Nhịn nhiều ngày, gan làm ra nhiều thể ceton và não dùng chúng thay một phần lớn glucose. Nhờ não bớt cần glucose, cơ thể bớt phải phá đạm của cơ để tạo đường. Đây là cơ chế sinh tồn, không phải chế độ ăn được khuyến nghị: nhịn đói kéo dài cần có thầy thuốc theo dõi."
    ]
  },
  {
    "id": "khi-van-dong",
    "title": "Khi vận động: cường độ quyết định nhiên liệu",
    "paragraphs": [
      "Lúc nghỉ và khi vận động nhẹ đến vừa, mỡ là nguồn năng lượng chính. Càng tăng cường độ, cơ càng phá nhiều glycogen và huy động thêm sợi cơ co nhanh, nên tỉ lệ đường tăng còn tỉ lệ mỡ giảm. Điểm hai đường giao nhau gọi là điểm giao (crossover).",
      "Mức đốt mỡ cao nhất thường nằm ở cường độ vừa phải, theo một tổng quan là khoảng 45 đến 65% sức tiêu thụ oxy tối đa, và khác nhau giữa từng người. Tập sức bền đều đặn giúp cơ đốt mỡ tốt hơn ở cùng một mức gắng sức.",
      "Vì sao gắng sức nặng thì mỡ không theo kịp? Axit béo phải đi từ mô mỡ qua máu, vào tế bào cơ rồi vào ty thể; quãng vận chuyển đó có giới hạn tốc độ. Glycogen thì nằm sẵn trong cơ."
    ]
  },
  {
    "id": "creatine",
    "title": "Creatine: pin dự phòng cho vài giây",
    "paragraphs": [
      "Khoảng hai phần ba creatine trong cơ nằm ở dạng phosphocreatine. Khi cơ co hết sức, phosphocreatine trao nhóm phosphate để tái tạo ATP ngay lập tức. ATP và phosphocreatine có sẵn chỉ đủ cho gắng sức tối đa khoảng 5 đến 10 giây.",
      "Bổ sung creatine làm tăng lượng creatine và phosphocreatine trong cơ. Nghiên cứu ghi nhận lợi ích cho sức mạnh tối đa, các hiệp gắng sức hết mức và chạy nước rút lặp lại, một phần nhờ phosphocreatine được tái tạo nhanh hơn giữa các hiệp. Creatine không phải nhiên liệu để đốt mỡ: nó giúp tập nặng tốt hơn, còn việc mất mỡ vẫn là chuyện của cả ngày."
    ]
  },
  {
    "id": "tap-khi-doi",
    "title": "Tập khi đói lâu: kho vẫn đầy, mệt là chuyện khác",
    "paragraphs": [
      "Ăn tối rồi sáng hôm sau tập khi chưa ăn gì: insulin đã thấp suốt đêm, lúc tập adrenaline tăng thêm, nên mô mỡ nhả axit béo mạnh và cơ đốt mỡ nhiều hơn so với tập ngay sau bữa ăn. Glycogen ở gan vơi bớt sau một đêm, gan bù bằng cách tạo đường mới.",
      "Kho năng lượng không thiếu: một tổng quan ước tính người chỉ có 7 đến 14% mỡ cơ thể vẫn mang hơn 30.000 kcal dự trữ trong mô mỡ. Vì vậy cảm giác mệt buổi sáng không có nghĩa là kho năng lượng đã cạn.",
      "Đó cũng là lý do pre-workout giống một \"lệnh bài\" hơn là nhiên liệu: loại thường gặp gần như không có đường, đạm hay chất béo. Caffeine là thành phần được nghiên cứu nhiều nhất và cải thiện thành tích ở nhiều nghiên cứu, dù không phải tất cả. Beta-alanine cần dùng đều nhiều tuần để tăng carnosine, chất đệm axit trong cơ, hữu ích nhất cho gắng sức nặng kéo dài khoảng 1 đến 4 phút. Citrulline được chuyển thành arginine, nguyên liệu tạo nitric oxide làm giãn mạch; bằng chứng về thành tích còn chưa thống nhất.",
      "Tập lúc đói đốt nhiều mỡ hơn trong buổi tập, nhưng một thử nghiệm so sánh tập đói và tập no (cùng chế độ ăn thiếu năng lượng) không thấy khác biệt về lượng mỡ mất đi. Chọn tập lúc đói hay no nên dựa vào việc bạn tập có tốt, có bền không."
    ]
  },
  {
    "id": "dot-mo-khac-mat-mo",
    "title": "Đốt mỡ lúc này khác với mất mỡ cả ngày",
    "paragraphs": [
      "Tỉ lệ mỡ trong nhiên liệu tại một thời điểm không nói lên bạn mất bao nhiêu mỡ sau một ngày, một tuần. Trong nghiên cứu ăn kiêng có kiểm soát của NIH, cắt tinh bột làm insulin giảm và tăng đốt mỡ đúng như dự đoán, nhưng cắt chất béo với cùng số năng lượng lại làm mất nhiều mỡ hơn.",
      "Cách hiểu đúng: hormone và cường độ vận động quyết định nhiên liệu được đốt vào lúc nào; tổng năng lượng vào và ra trong nhiều ngày quyết định mỡ dự trữ tăng hay giảm. Đốt ít mỡ lúc chạy nặng không có nghĩa chạy nặng kém giảm mỡ: lượng mỡ dự trữ do cán cân năng lượng của nhiều ngày quyết định, không phải do 30 phút tập."
    ]
  },
  {
    "id": "ghi-nho",
    "title": "Ghi nhớ nhanh",
    "bullets": [
      "Cơ thể luôn đốt hỗn hợp; chỉ có tỉ lệ đường và mỡ thay đổi.",
      "Insulin cao (sau ăn): ưu tiên glucose, cất phần dư. Insulin thấp, glucagon cao (khi nhịn): gan nhả đường cho não, cơ và tim đốt mỡ.",
      "Vận động nhẹ và vừa: mỡ là nguồn chính. Càng nặng càng dựa vào glycogen. Vài giây hết sức: phosphocreatine.",
      "Nhịn nhiều ngày: não chuyển sang dùng nhiều thể ceton, giúp tiết kiệm đạm của cơ.",
      "Creatine tăng \"pin\" phosphocreatine cho gắng sức ngắn, không phải chất đốt mỡ.",
      "Tập khi đói lâu: đốt nhiều mỡ hơn trong buổi tập, kho năng lượng vẫn đầy; lượng mỡ mất đi sau nhiều tuần không khác tập lúc no."
    ]
  }
]$json$::jsonb,
    $json$
{
  "type": "state-panel",
  "title": "Đổi trạng thái, xem cơ thể đổi nhiên liệu",
  "groups": [
    { "id": "an-uong", "label": "Theo bữa ăn" },
    { "id": "van-dong", "label": "Theo vận động" }
  ],
  "fuels": [
    { "id": "glucose", "label": "Glucose" },
    { "id": "glycogen", "label": "Glycogen" },
    { "id": "fat", "label": "Axit béo" },
    { "id": "ketone", "label": "Thể ceton" },
    { "id": "pcr", "label": "Phosphocreatine" }
  ],
  "organs": [
    { "id": "brain", "label": "Não" },
    { "id": "heart", "label": "Tim" },
    { "id": "muscle", "label": "Cơ xương" },
    { "id": "liver", "label": "Gan" },
    { "id": "adipose", "label": "Mô mỡ" }
  ],
  "hormones": [
    { "id": "insulin", "label": "Insulin", "role": "cất vào kho" },
    { "id": "glucagon", "label": "Glucagon", "role": "gan nhả đường" },
    { "id": "adrenaline", "label": "Adrenaline", "role": "huy động nhanh" }
  ],
  "states": [
    {
      "id": "vua-an",
      "group": "an-uong",
      "label": "Vừa ăn xong",
      "hint": "trong vài giờ sau bữa",
      "summary": "Glucose từ bữa ăn tràn vào máu. Insulin tăng: các mô ưu tiên dùng glucose, phần dư được cất thành glycogen và mỡ.",
      "hormones": { "insulin": "up", "glucagon": "down", "adrenaline": null },
      "organs": {
        "brain": { "burns": [{ "fuel": "glucose", "main": true }], "note": "Não gần như luôn chạy bằng glucose." },
        "heart": { "burns": [{ "fuel": "fat", "main": true }, { "fuel": "glucose", "main": false }], "note": "Tim ưa axit béo, sau ăn dùng thêm glucose." },
        "muscle": { "burns": [{ "fuel": "glucose", "main": true }], "stores": ["glycogen"], "note": "Insulin giúp glucose vào cơ để dùng hoặc cất." },
        "liver": { "stores": ["glycogen"], "note": "Cất glucose thành glycogen; insulin hãm việc tạo đường mới." },
        "adipose": { "stores": ["fat"], "note": "Insulin hãm việc phân giải mỡ, chất béo của bữa ăn được cất lại." }
      }
    },
    {
      "id": "nhin-dem",
      "group": "an-uong",
      "label": "Nhịn qua đêm",
      "hint": "sáng chưa ăn sáng",
      "summary": "Insulin giảm, glucagon tăng. Gan nhả glucose cho não; cơ và tim chuyển sang đốt axit béo do mô mỡ nhả ra.",
      "hormones": { "insulin": "down", "glucagon": "up", "adrenaline": null },
      "organs": {
        "brain": { "burns": [{ "fuel": "glucose", "main": true }], "note": "Vẫn dùng glucose, do gan cung cấp." },
        "heart": { "burns": [{ "fuel": "fat", "main": true }], "note": "Đốt axit béo là chính." },
        "muscle": { "burns": [{ "fuel": "fat", "main": true }], "note": "Ngừng lấy glucose, chuyển sang axit béo để dành đường cho não." },
        "liver": { "releases": ["glucose"], "note": "Phá glycogen và bắt đầu tạo đường mới để giữ đường huyết." },
        "adipose": { "releases": ["fat"], "note": "Insulin thấp, enzyme HSL hoạt động: mỡ được cắt ra thành axit béo." }
      }
    },
    {
      "id": "nhin-lau",
      "group": "an-uong",
      "label": "Nhịn nhiều ngày",
      "hint": "cơ chế sinh tồn",
      "summary": "Glycogen gần cạn. Gan làm ra nhiều thể ceton từ axit béo; não dùng thể ceton thay một phần lớn glucose, nhờ đó cơ thể bớt phá đạm của cơ.",
      "hormones": { "insulin": "down", "glucagon": "up", "adrenaline": null },
      "organs": {
        "brain": { "burns": [{ "fuel": "ketone", "main": true }, { "fuel": "glucose", "main": false }], "note": "Thể ceton trở thành nguồn chính." },
        "heart": { "burns": [{ "fuel": "fat", "main": true }, { "fuel": "ketone", "main": false }], "note": "Axit béo và một phần thể ceton." },
        "muscle": { "burns": [{ "fuel": "fat", "main": true }], "note": "Đốt mỡ; đạm của cơ bị phá ít hơn so với những ngày đầu." },
        "liver": { "releases": ["ketone", "glucose"], "note": "Tạo thể ceton từ axit béo; tạo đường mới từ axit amin và glycerol." },
        "adipose": { "releases": ["fat"], "note": "Kho mỡ là nguồn năng lượng chủ yếu." }
      }
    },
    {
      "id": "chay-nhe",
      "group": "van-dong",
      "label": "Đi bộ nhanh, chạy nhẹ",
      "hint": "kéo dài, còn nói chuyện được",
      "summary": "Adrenaline tăng, insulin giảm: mô mỡ nhả axit béo vào máu. Ở cường độ nhẹ và vừa, mỡ là nguồn năng lượng chính của cơ.",
      "hormones": { "insulin": "down", "glucagon": null, "adrenaline": "up" },
      "organs": {
        "brain": { "burns": [{ "fuel": "glucose", "main": true }], "note": "Không đổi: vẫn glucose." },
        "heart": { "burns": [{ "fuel": "fat", "main": true }, { "fuel": "glucose", "main": false }], "note": "Đập nhanh hơn, vẫn ưa axit béo." },
        "muscle": { "burns": [{ "fuel": "fat", "main": true }, { "fuel": "glycogen", "main": false }, { "fuel": "glucose", "main": false }], "note": "Mỡ là chính; glycogen và glucose góp phần." },
        "liver": { "releases": ["glucose"], "note": "Nhả glucose bù phần cơ lấy từ máu." },
        "adipose": { "releases": ["fat"], "note": "Adrenaline bật enzyme HSL, axit béo đổ vào máu." }
      }
    },
    {
      "id": "tap-khi-doi",
      "group": "van-dong",
      "label": "Tập khi đói lâu",
      "hint": "ăn tối, sáng hôm sau tập",
      "summary": "Insulin thấp từ tối hôm trước, lúc tập adrenaline tăng thêm: mô mỡ nhả axit béo mạnh, cơ đốt mỡ nhiều hơn so với tập sau khi ăn. Kho năng lượng vẫn đầy; gan tạo thêm đường mới để giữ đường huyết.",
      "hormones": { "insulin": "down", "glucagon": "up", "adrenaline": "up" },
      "organs": {
        "brain": { "burns": [{ "fuel": "glucose", "main": true }], "note": "Vẫn glucose, do gan cung cấp." },
        "heart": { "burns": [{ "fuel": "fat", "main": true }], "note": "Axit béo dồi dào, tim đốt mỡ là chính." },
        "muscle": { "burns": [{ "fuel": "fat", "main": true }, { "fuel": "glycogen", "main": false }], "note": "Mỡ là nguồn chính; glycogen trong cơ góp phần, nhiều hơn khi đẩy nặng." },
        "liver": { "releases": ["glucose"], "note": "Glycogen gan đã vơi sau một đêm; tạo đường mới nhiều hơn để bù." },
        "adipose": { "releases": ["fat"], "note": "Insulin thấp cộng adrenaline: mỡ được huy động mạnh." }
      }
    },
    {
      "id": "chay-nang",
      "group": "van-dong",
      "label": "Chạy nặng",
      "hint": "thở dốc, khó nói thành câu",
      "summary": "Qua điểm giao (crossover): cơ phá glycogen nhanh và huy động sợi cơ co nhanh. Đường thành nguồn chính, tỉ lệ mỡ giảm vì axit béo không vận chuyển kịp.",
      "hormones": { "insulin": "down", "glucagon": null, "adrenaline": "up" },
      "organs": {
        "brain": { "burns": [{ "fuel": "glucose", "main": true }], "note": "Không đổi: vẫn glucose." },
        "heart": { "burns": [{ "fuel": "glucose", "main": true }, { "fuel": "fat", "main": false }], "note": "Tim cũng dựa vào đường nhiều hơn khi gắng sức nặng." },
        "muscle": { "burns": [{ "fuel": "glycogen", "main": true }, { "fuel": "glucose", "main": true }, { "fuel": "fat", "main": false }], "note": "Glycogen có sẵn trong cơ là nguồn nhanh nhất." },
        "liver": { "releases": ["glucose"], "note": "Nhả glucose vào máu." },
        "adipose": { "releases": ["fat"], "note": "Vẫn nhả axit béo nhưng cơ không dùng kịp." }
      }
    },
    {
      "id": "nuoc-rut",
      "group": "van-dong",
      "label": "Nước rút vài giây",
      "hint": "bật nhảy, đẩy tạ nặng",
      "summary": "Vài giây hết sức: cơ dùng ATP có sẵn và phosphocreatine để tái tạo ATP tức thì, kèm phá glycogen. Mỡ không đủ nhanh để góp mặt.",
      "hormones": { "insulin": null, "glucagon": null, "adrenaline": "up" },
      "organs": {
        "brain": { "burns": [{ "fuel": "glucose", "main": true }], "note": "Không đổi: vẫn glucose." },
        "heart": { "burns": [{ "fuel": "glucose", "main": true }, { "fuel": "fat", "main": false }], "note": "Nhịp tăng vọt." },
        "muscle": { "burns": [{ "fuel": "pcr", "main": true }, { "fuel": "glycogen", "main": true }], "note": "Phosphocreatine chỉ đủ cho gắng sức tối đa khoảng 5 đến 10 giây." },
        "liver": { "note": "Trong vài giây đó gan gần như không kịp góp phần." },
        "adipose": { "note": "Quá chậm để góp mặt trong vài giây." }
      }
    }
  ],
  "sort": {
    "prompt": "Mỗi hoạt động dựa chủ yếu vào nhiên liệu nào? Chọn một hoạt động rồi chọn ngăn, hoặc kéo thả.",
    "bins": [
      { "id": "pcr", "label": "Phosphocreatine (vài giây)" },
      { "id": "sugar", "label": "Glycogen, glucose" },
      { "id": "fat", "label": "Mỡ (axit béo)" }
    ],
    "items": [
      { "id": "nhay-cao", "label": "Bật nhảy cao một lần", "bin": "pcr", "why": "Gắng sức tối đa vài giây: ATP và phosphocreatine có sẵn." },
      { "id": "day-ta", "label": "Đẩy tạ nặng 1–2 lần", "bin": "pcr", "why": "Rất ngắn và hết sức, giống bật nhảy." },
      { "id": "chay-doc", "label": "Chạy hết sức lên dốc vài phút", "bin": "sugar", "why": "Nặng và kéo dài vài phút: vượt điểm giao, glycogen là chính." },
      { "id": "nao-dem", "label": "Não lúc ngủ qua đêm", "bin": "sugar", "why": "Não dùng glucose do gan nhả ra." },
      { "id": "di-bo", "label": "Đi bộ nhanh một giờ", "bin": "fat", "why": "Cường độ nhẹ đến vừa: mỡ là nguồn chính." },
      { "id": "tim-nghi", "label": "Tim lúc nghỉ", "bin": "fat", "why": "Tim ưa axit béo." },
      { "id": "co-dem", "label": "Cơ lúc ngủ qua đêm", "bin": "fat", "why": "Insulin thấp, cơ chuyển sang đốt axit béo." }
    ]
  },
  "note": "Bảng rút gọn: chỉ ghi hướng tăng, giảm của hormone và nhiên liệu chính / có dùng, không ghi tỉ lệ chính xác. Mỗi người, mỗi mức tập luyện có tỉ lệ khác nhau. Dấu gạch ngang nghĩa là hormone đó không phải yếu tố chính ở trạng thái này."
}$json$::jsonb,
    now()
FROM lesson WHERE slug = 'luc-nao-co-the-dot-duong-luc-nao-dot-mo';

UPDATE lesson l SET current_published_version_id = v.id
FROM lesson_version v
WHERE v.lesson_id = l.id AND l.slug = 'luc-nao-co-the-dot-duong-luc-nao-dot-mo' AND v.version_no = 1;

INSERT INTO source (lesson_version_id, position, title, publisher, url)
SELECT v.id, s.position, s.title, s.publisher, s.url
FROM lesson_version v
JOIN lesson l ON l.id = v.lesson_id AND l.slug = 'luc-nao-co-the-dot-duong-luc-nao-dot-mo' AND v.version_no = 1
CROSS JOIN (VALUES
    (1, 'Physiology, Fasting', 'StatPearls, NCBI Bookshelf', 'https://www.ncbi.nlm.nih.gov/books/NBK534877/'),
    (2, 'Physiology, Gluconeogenesis', 'StatPearls, NCBI Bookshelf', 'https://www.ncbi.nlm.nih.gov/books/NBK541119/'),
    (3, 'Biochemistry, Gluconeogenesis', 'StatPearls, NCBI Bookshelf', 'https://www.ncbi.nlm.nih.gov/books/NBK544346/'),
    (4, 'Regulation of adipose tissue lipolysis revisited', 'Proceedings of the Nutrition Society', 'https://cambridge.org/core/services/aop-cambridge-core/content/view/9B04872F5E6D17E38D9EBAEE061A2D77/S0029665109990279a.pdf/regulation_of_adipose_tissue_lipolysis_revisited.pdf'),
    (5, 'Brain Metabolism during Fasting (Owen, Cahill và cộng sự, 1967)', 'Journal of Clinical Investigation', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC292907'),
    (6, 'Balance of carbohydrate and lipid utilization during exercise: the "crossover" concept', 'Journal of Applied Physiology (1994), PubMed', 'https://pubmed.ncbi.nlm.nih.gov/7928844/'),
    (7, 'Understanding the factors that effect maximal fat oxidation', 'Journal of the International Society of Sports Nutrition (2018)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5766985'),
    (8, 'ISSN position stand: safety and efficacy of creatine supplementation in exercise, sport, and medicine', 'Journal of the International Society of Sports Nutrition (2017)', 'https://pmc.ncbi.nlm.nih.gov/articles/5469049/'),
    (9, 'Creatine Supplementation and Exercise Performance: A Brief Review', 'Journal of Sports Science and Medicine', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3963244'),
    (10, 'Calorie for calorie, dietary fat restriction results in more body fat loss than carbohydrate restriction in people with obesity', 'Cell Metabolism (2015)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4603544'),
    (11, 'Body composition changes associated with fasted versus non-fasted aerobic exercise', 'Journal of the International Society of Sports Nutrition (2014)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4242477'),
    (12, 'ISSN position stand: caffeine and exercise performance', 'Journal of the International Society of Sports Nutrition (2021)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7777221'),
    (13, 'ISSN position stand: Beta-Alanine', 'Journal of the International Society of Sports Nutrition (2015)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4501114'),
    (14, 'Effects of Citrulline Supplementation on Exercise Performance in Humans: A Review of the Current Literature', 'Journal of Strength and Conditioning Research (2020), PubMed', 'https://pubmed.ncbi.nlm.nih.gov/31977835/')
) AS s (position, title, publisher, url);

INSERT INTO quiz_question (lesson_version_id, position, text, options_json, correct_index, explanation)
SELECT v.id, q.position, q.text, q.options::jsonb, q.correct_index, q.explanation
FROM lesson_version v
JOIN lesson l ON l.id = v.lesson_id AND l.slug = 'luc-nao-co-the-dot-duong-luc-nao-dot-mo' AND v.version_no = 1
CROSS JOIN (VALUES
    (1, 'Sau một đêm nhịn, não dùng chủ yếu nhiên liệu nào?',
        '["Axit béo", "Glucose do gan nhả ra", "Thể ceton"]',
        1, 'Não hầu như không đốt axit béo; sau một đêm nó vẫn dùng glucose do gan cung cấp. Thể ceton chỉ thành nguồn chính khi nhịn nhiều ngày.'),
    (2, 'Khi tăng dần cường độ chạy, điều gì xảy ra với nhiên liệu của cơ?',
        '["Tỉ lệ mỡ tăng dần", "Tỉ lệ glycogen, glucose tăng dần", "Tỉ lệ không đổi"]',
        1, 'Theo khái niệm điểm giao (crossover), càng gắng sức nặng thì cơ càng dựa vào glycogen và glucose, tỉ lệ mỡ giảm.'),
    (3, 'Bổ sung creatine giúp ích chủ yếu ở đâu?',
        '["Đốt mỡ nhanh hơn khi nghỉ", "Tái tạo ATP nhanh cho các lần gắng sức tối đa ngắn", "Thay glycogen khi chạy đường dài"]',
        1, 'Creatine làm tăng phosphocreatine trong cơ, nguồn tái tạo ATP tức thì cho vài giây gắng sức tối đa và giúp hồi phục nhanh hơn giữa các hiệp.')
) AS q (position, text, options, correct_index, explanation);
