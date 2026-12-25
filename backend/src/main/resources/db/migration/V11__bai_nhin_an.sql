-- =====================================================================
-- V11: Bài "Nhịn ăn thật sự làm gì trong cơ thể?" (cụm Năng lượng).
-- Hai phần tương tác (kiểu mới "fasting-explorer"):
-- 1. Dòng thời gian nhịn 0-72 giờ. Điểm mốc của các đường (mức tương đối 0..1) dựa trên:
--    - tỉ lệ đường gan tự làm mới: ~47% sau 14 giờ, 67% sau 22 giờ, 93% sau 42 giờ (Landau 1996);
--    - thương số hô hấp 0,80 → 0,76 → 0,72 ở giờ 12, 36, 72 (Webber 1994), quy ra phần năng lượng từ mỡ;
--    - GH tăng khoảng 5 lần sau 24 giờ nhịn; insulin giảm mạnh trong 3 ngày đầu (Cahill);
--    - ketone tăng dần, chưa đạt bình nguyên sau 17 ngày (Owen 1969).
--    Các mốc giờ 0 và 4 và hình dạng giữa các mốc là minh hoạ; chú thích ghi rõ.
-- 2. Một ngày ăn: 1, 2, 3 bữa và 3 bữa kèm ăn vặt. "Đang hấp thu" khoảng 4 giờ sau bữa chính (sách sinh lý
--    học); 2 giờ cho bữa phụ là minh hoạ.
-- Mỗi điều đã biết đi kèm nhãn độ mạnh bằng chứng: thử nghiệm trên người, quan sát trên người,
-- động vật, tế bào, chưa có bằng chứng. Hai thanh tỉ lệ: đốt đường hay mỡ (theo thương số hô hấp),
-- đường trong máu từ kho hay gan tự làm (theo Landau 1996), trước giờ 4 thì ghi đường đến từ bữa ăn.
-- Lưu ý Flyway: sau thẻ $json$ luôn xuống dòng (xem V3). Trong JSON dùng ngoặc kép cong “ ” cho trích dẫn.
-- =====================================================================

INSERT INTO lesson (topic_id, slug, question, display_order)
SELECT id, 'nhin-an-that-su-lam-gi-trong-co-the', 'Nhịn ăn thật sự làm gì trong cơ thể?', 18
FROM topic WHERE slug = 'nang-luong';

INSERT INTO lesson_context (lesson_id, context_id)
SELECT l.id, c.id FROM lesson l, life_context c
WHERE l.slug = 'nhin-an-that-su-lam-gi-trong-co-the' AND c.slug = 'an-uong';

INSERT INTO lesson_version (lesson_id, version_no, status, teaser, short_answer, body_json, interactive_config_json, published_at)
SELECT id, 1, 'PUBLISHED',
    'Kéo từ giờ 0 tới giờ 72 để xem cơ thể đốt đường hay mỡ, gan làm gì, hormone ra sao và điều gì đã có bằng chứng; so 1, 2, 3 bữa và ăn vặt.',
    'Nhịn ăn là trạng thái cơ thể đi qua mỗi đêm: sau khoảng 4 giờ, insulin xuống, gan nhả đường dự trữ rồi dần tự làm đường mới, mỡ thành nhiên liệu chính, nhịn dài thì ketone và hormone tăng trưởng tăng. Những điều này đã đo được ở người. Còn “tái chế tế bào”, “trẻ hoá”, “kéo dài tuổi thọ” chủ yếu mới thấy ở động vật hoặc chưa có bằng chứng ở người. Số bữa trong ngày không làm đổi tiêu hao năng lượng; điều khác biệt là tổng năng lượng, giờ ăn so với nhịp sinh học, và những lần ăn vặt nhiều đường.',
    $json$
[
  {
    "id": "trang-thai",
    "title": "Nhịn ăn là trạng thái cơ thể đi qua mỗi đêm",
    "paragraphs": [
      "Sách sinh lý học chia chuyển hoá thành ba trạng thái: đang hấp thu (vừa ăn, đang tiêu hoá và cất trữ), sau hấp thu (thức ăn đã được tiêu hoá, hấp thu và cất xong) và đói kéo dài. Trạng thái sau hấp thu thường bắt đầu khoảng 4 giờ sau bữa ăn và kéo dài tới bữa kế tiếp. Ai ngủ qua đêm cũng đã nhịn ăn; bỏ bữa giữa ngày cũng đưa cơ thể vào trạng thái này.",
      "Vì vậy “nhịn ăn” không phải một chế độ lạ với cơ thể. Câu hỏi đáng hỏi là: nhịn bao lâu thì điều gì thay đổi, và điều nào đã đo được ở người, điều nào mới thấy ở động vật."
    ]
  },
  {
    "id": "gan-va-duong",
    "title": "Từ giờ 4 tới giờ 48: gan nhả đường, rồi tự làm đường",
    "paragraphs": [
      "Sau khi hấp thu xong, insulin giảm, glucagon tăng, và gan phân giải glycogen để giữ đường huyết. Nhưng ngay cả trong một đêm, gan không chỉ dùng kho: đo bằng cộng hưởng từ, nhóm Rothman và Shulman thấy gan tự làm đường mới (tân tạo đường) chiếm khoảng 64% lượng đường gan sản xuất trong 22 giờ đầu nhịn.",
      "Một phép đo khác bằng nước đánh dấu đồng vị cho con số theo giờ: tân tạo đường chiếm khoảng 47% sau 14 giờ, 67% sau 22 giờ và 93% sau 42 giờ nhịn. Nói cách khác, qua ngày thứ hai, gần như toàn bộ đường trong máu là đường gan vừa làm từ glycerol của mỡ, lactate và axit amin, không còn từ kho glycogen."
    ]
  },
  {
    "id": "mo-va-ketone",
    "title": "Mỡ thành nhiên liệu chính, ketone tăng dần",
    "paragraphs": [
      "Thương số hô hấp (tỉ lệ CO₂ thở ra trên O₂ hít vào) cho biết cơ thể đang đốt gì: gần 1,0 là đốt đường, gần 0,7 là đốt mỡ. Ở người khỏe nhịn ăn, chỉ số này giảm từ 0,80 ở giờ 12 xuống 0,76 ở giờ 36 và 0,72 ở giờ 72: mỡ chiếm phần lớn và ngày càng lớn trong nhiên liệu.",
      "Khi nhịn dài, gan biến một phần axit béo thành ketone. Các phép đo kinh điển của Cahill cho thấy khi nhịn nhiều tuần, beta-hydroxybutyrate và acetoacetate thay glucose làm nhiên liệu chính cho não, và nồng độ ketone còn tăng tới khoảng ngày thứ 17 mới chững lại. Trong một hai ngày đầu, ketone mới chỉ bắt đầu lên."
    ]
  },
  {
    "id": "hormone",
    "title": "Hormone: insulin xuống, GH lên, trao đổi chất không sập",
    "paragraphs": [
      "Insulin và đường huyết giảm mạnh trong 3 ngày đầu nhịn. Hormone tăng trưởng (GH) thì tăng: một nghiên cứu đo trong buồng chuyển hoá thấy GH tăng khoảng 5 lần sau 24 giờ nhịn; nhịn 5 ngày làm GH tiết thành nhiều đợt hơn. Vai trò của GH lúc này là huy động mỡ và giữ đạm, không phải “trẻ hoá”.",
      "Trao đổi chất có chậm lại không? Câu trả lời có hai mặt. Ở người gầy, tiêu hao năng lượng lúc nghỉ tăng từ ngày 1 tới ngày 3, đi cùng noradrenaline tăng; một nghiên cứu khác thấy tăng rõ ở giờ 36. Nhưng trong buồng chuyển hoá, tổng tiêu hao của cả ngày nhịn 24 giờ giảm trung bình khoảng 8%, và mức giảm khác nhau nhiều giữa người với người. Trao đổi chất không sập, nhưng cũng không tăng lên nhờ nhịn.",
      "Cơn đói thì đi theo sóng: khi nhịn 24 giờ, ghrelin vẫn lên rồi tự xuống đúng vào các giờ ăn quen, và cả ngày có xu hướng giảm dần (xem bài “Vì sao cơn đói đến đúng giờ?”)."
    ]
  },
  {
    "id": "te-bao",
    "title": "Tế bào: autophagy có thật, nhưng ở người chưa đo được bao nhiêu",
    "paragraphs": [
      "Autophagy (tự thực) là cách tế bào gói các thành phần cũ, hỏng bên trong nó lại để phân giải và tái chế. Yoshinori Ohsumi nhận giải Nobel Y học 2016 vì tìm ra các gen điều khiển quá trình này, bằng thí nghiệm bỏ đói men bánh mì. Lưu ý: autophagy tái chế thành phần bên trong tế bào, không phải “tái chế tế bào hư”.",
      "Ở động vật, nhịn ăn kích thích autophagy rất mạnh. Ở người thì khó đo vì không lấy mẫu mô liên tục được: một thử nghiệm năm 2025 viết rằng điều này chưa từng được chứng minh ở người, và nhóm ăn giới hạn giờ trong thử nghiệm không tăng đáng kể so với lúc đầu. Chưa ai biết người cần nhịn bao lâu, và mô nào phản ứng.",
      "Tương tự, nghiên cứu nổi tiếng về “nhịn ăn tái tạo tế bào gốc” (nhóm Longo, 2014) làm trên chuột nhịn 48-120 giờ nhiều chu kỳ; ở người mới có dữ liệu sơ bộ trên bệnh nhân hoá trị."
    ]
  },
  {
    "id": "lao-hoa",
    "title": "Lão hoá và trẻ hoá: bằng chứng ở người còn mỏng",
    "paragraphs": [
      "Giảm năng lượng ăn vào kéo dài tuổi thọ ở giun, ruồi, chuột. Ở người chưa thể theo dõi tới cuối đời, nên các nhà khoa học dùng dấu ấn sinh học. Thử nghiệm CALERIE (giảm calo hằng ngày trong 2 năm, không phải nhịn theo giờ) làm chậm nhịp lão hoá đo bằng DNA (DunedinPACE) khoảng 2-3%, nhưng không làm thay đổi các “đồng hồ tuổi sinh học” khác như PhenoAge, GrimAge.",
      "Chưa có thử nghiệm nào trên người cho thấy nhịn ăn “đảo ngược tuổi”."
    ]
  },
  {
    "id": "so-bua",
    "title": "1, 2, 3 bữa hay ăn vặt: cái gì thực sự khác?",
    "paragraphs": [
      "Số bữa không làm đổi tiêu hao năng lượng: đo bằng buồng chuyển hoá và nước đánh dấu, ăn rải nhiều bữa nhỏ hay dồn ít bữa lớn tiêu hao 24 giờ như nhau. Câu “ăn nhiều bữa nhỏ để đẩy trao đổi chất” không đúng; câu “cơ thể sinh ra để ăn 3 bữa” cũng không có cơ sở sinh lý.",
      "Các thử nghiệm ngẫu nhiên so sánh trực tiếp: ăn trong khung 8 giờ kèm giảm calo không giảm cân, giảm mỡ hơn giảm calo thường sau 12 tháng (NEJM 2022); ăn 12h-20h không cần đếm calo giảm cân hơn nhóm chứng nhưng không hơn giảm calo (Annals 2023); kiểu 16:8 so với 3 bữa trong 12 tuần không khác biệt có ý nghĩa (TREAT 2020). Nhịn theo giờ hiệu quả chủ yếu vì dễ ăn ít đi.",
      "Điều cơ thể thật sự có là nhịp sinh học: cùng một bữa ăn, đường huyết sau ăn lúc 8 giờ tối cao hơn khoảng 17% so với 8 giờ sáng. Ăn trong 6 giờ, xong trước 3 giờ chiều cải thiện độ nhạy insulin ở nam giới tiền tiểu đường dù không giảm cân; ngược lại, ăn muộn với cùng lượng calo làm đói hơn và giảm tiêu hao lúc thức. Ăn vặt nhiều đường vào buổi chiều tối (trà sữa, bánh kẹo) vừa thêm năng lượng, vừa thêm những lần insulin nhô lên, lại rơi vào giờ cơ thể dung nạp đường kém."
    ]
  },
  {
    "id": "ai-khong-nen",
    "title": "Ai không nên tự nhịn",
    "paragraphs": [
      "Với người đái tháo đường, hạ đường huyết là rủi ro số một khi nhịn, nhất là người dùng insulin hoặc thuốc nhóm sulfonylurea; người típ 1 rủi ro cao hơn típ 2. Phụ nữ mang thai, trẻ em và người có tiền sử rối loạn ăn uống cũng không nên tự nhịn. Nhịn dài nhiều ngày cần có nhân viên y tế theo dõi. Bài học này không thay cho lời khuyên của bác sĩ."
    ]
  },
  {
    "id": "tom-tat",
    "title": "Tóm tắt",
    "bullets": [
      "Khoảng 4 giờ sau ăn, cơ thể chuyển từ trạng thái đang hấp thu sang sau hấp thu; ai ngủ qua đêm cũng đã nhịn.",
      "Gan nhả đường rồi tự làm đường: tân tạo đường chiếm khoảng 47% sau 14 giờ và 93% sau 42 giờ.",
      "Mỡ thành nhiên liệu chính, ketone tăng dần; GH tăng khoảng 5 lần sau 24 giờ; tiêu hao lúc nghỉ không giảm trong vài ngày đầu, dù tổng tiêu hao ngày nhịn giảm nhẹ.",
      "Autophagy, tái tạo tế bào gốc, chống lão hoá: mạnh ở động vật, ở người còn hạn chế hoặc chưa có.",
      "Số bữa không đổi tiêu hao năng lượng; điều khác biệt là tổng năng lượng, giờ ăn so với nhịp sinh học, và ăn vặt nhiều đường."
    ]
  }
]$json$::jsonb,
    $json$
{
  "type": "fasting-explorer",
  "title": "Nhịn ăn theo giờ",
  "timeline": {
    "maxHours": 72,
    "stages": [
      { "id": "hap-thu", "from": 0, "to": 4, "label": "Đang hấp thu", "summary": "Thức ăn đang được tiêu hoá. Insulin cao: đường vào cơ, gan cất glycogen, mỡ được cất vào mô mỡ." },
      { "id": "sau-hap-thu", "from": 4, "to": 12, "label": "Sau hấp thu", "summary": "Ăn xong khoảng 4 giờ. Insulin xuống, glucagon lên, gan nhả glycogen giữ đường huyết, mỡ bắt đầu được dùng nhiều hơn." },
      { "id": "qua-dem", "from": 12, "to": 24, "label": "Nhịn qua đêm và hơn", "summary": "Kho glycogen gan vơi dần. Gan tự làm đường mới ngày càng nhiều: khoảng 47% sau 14 giờ, 67% sau 22 giờ. Mỡ chiếm phần lớn nhiên liệu." },
      { "id": "nhin-dai", "from": 24, "to": 48, "label": "Nhịn dài", "summary": "Glycogen gan gần cạn; sau 42 giờ khoảng 93% đường do gan vừa làm. GH tăng khoảng 5 lần, ketone tăng rõ, tiêu hao lúc nghỉ chưa giảm." },
      { "id": "rat-dai", "from": 48, "to": 72, "label": "Nhịn rất dài", "summary": "Mỡ là nhiên liệu chính, ketone tiếp tục tăng và dần được não dùng. Cơ thể bắt đầu tiết kiệm đạm. Nhịn tới mức này nên có theo dõi y tế." }
    ],
    "series": [
      { "id": "insulin", "label": "Insulin", "knots": [[0, 1], [2, 0.85], [4, 0.35], [8, 0.2], [12, 0.15], [24, 0.1], [72, 0.05]] },
      { "id": "glycogen", "label": "Glycogen gan", "knots": [[0, 1], [4, 1], [12, 0.75], [24, 0.4], [48, 0.15], [72, 0.1]] },
      { "id": "gluconeo", "label": "Đường gan tự làm", "knots": [[0, 0.1], [4, 0.3], [14, 0.47], [22, 0.67], [42, 0.93], [72, 0.95]] },
      { "id": "fat", "label": "Năng lượng từ mỡ", "knots": [[0, 0.25], [4, 0.45], [12, 0.67], [36, 0.8], [72, 0.93]] },
      { "id": "ketone", "label": "Ketone", "knots": [[0, 0.02], [12, 0.05], [24, 0.2], [48, 0.5], [72, 0.7]] },
      { "id": "gh", "label": "Hormone tăng trưởng", "knots": [[0, 0.15], [24, 0.75], [72, 0.85]] }
    ],
    "topics": [
      { "id": "te-bao", "label": "Tế bào" },
      { "id": "mo", "label": "Đốt mỡ và năng lượng" },
      { "id": "hormone", "label": "Hormone và cơn đói" },
      { "id": "lao-hoa", "label": "Lão hoá, trẻ hoá" },
      { "id": "rui-ro", "label": "Rủi ro" }
    ],
    "splits": [
      { "id": "fuel", "label": "Cơ thể đang đốt", "series": "fat", "low": "Đường", "high": "Mỡ" },
      {
        "id": "source", "label": "Đường trong máu đến từ", "series": "gluconeo",
        "low": "Kho glycogen gan", "high": "Gan tự làm mới", "from": 4,
        "beforeText": "Bữa vừa ăn: đường đang từ ruột vào máu, gan cất bớt vào kho."
      }
    ],
    "facts": [
      {
        "id": "nhien-lieu", "topic": "mo", "from": 4, "to": 72, "level": "human-trial",
        "title": "Mỡ dần thành nhiên liệu chính",
        "text": "Đo bằng hơi thở: sau 12 giờ khoảng hai phần ba năng lượng đến từ mỡ, sau 72 giờ hơn 90%."
      },
      {
        "id": "giam-mo", "topic": "mo", "from": 0, "to": 72, "level": "human-trial",
        "title": "Giảm mỡ lâu dài phụ thuộc tổng năng lượng, không phải giờ ăn",
        "text": "Sau 12 tháng, ăn trong khung 8 giờ kèm giảm calo không giảm mỡ hơn chỉ giảm calo (NEJM 2022)."
      },
      {
        "id": "trao-doi-chat", "topic": "mo", "from": 24, "to": 72, "level": "human-trial",
        "title": "Trao đổi chất không “sập” trong vài ngày đầu",
        "text": "Tiêu hao lúc nghỉ còn tăng nhẹ từ ngày 1 tới ngày 3; riêng tổng tiêu hao của một ngày nhịn 24 giờ giảm khoảng 8%."
      },
      {
        "id": "ketone", "topic": "mo", "from": 24, "to": 72, "level": "human-observational",
        "title": "Ketone tăng chậm, não dùng dần",
        "text": "Ketone bắt đầu lên rõ sau một ngày, còn tăng tới khoảng ngày 17; khi nhịn nhiều tuần nó thành nhiên liệu chính của não."
      },
      {
        "id": "insulin", "topic": "hormone", "from": 4, "to": 72, "level": "human-observational",
        "title": "Insulin xuống, cửa kho mỡ mở",
        "text": "Ăn xong khoảng 4 giờ insulin đã thấp; insulin thấp là tín hiệu cho mô mỡ nhả axit béo ra máu."
      },
      {
        "id": "gh", "topic": "hormone", "from": 12, "to": 72, "level": "human-trial",
        "title": "Hormone tăng trưởng tăng khoảng 5 lần sau 24 giờ",
        "text": "Vai trò lúc này là huy động mỡ và giữ đạm khi thiếu ăn, không có bằng chứng làm trẻ hoá."
      },
      {
        "id": "ghrelin", "topic": "hormone", "from": 0, "to": 72, "level": "human-observational",
        "title": "Cơn đói đến theo sóng, rồi tự lui",
        "text": "Khi nhịn 24 giờ, ghrelin vẫn lên rồi xuống đúng giờ ăn quen, cả ngày có xu hướng giảm (nghiên cứu nhỏ)."
      },
      {
        "id": "do-nhay", "topic": "hormone", "from": 0, "to": 72, "level": "human-trial",
        "title": "Ăn sớm trong ngày tốt cho độ nhạy insulin",
        "text": "Ăn trong 6 giờ và xong trước 3 giờ chiều cải thiện độ nhạy insulin dù không giảm cân; cùng một bữa, 8 giờ tối đường huyết cao hơn khoảng 17% so với 8 giờ sáng."
      },
      {
        "id": "autophagy", "topic": "te-bao", "from": 12, "to": 72, "level": "animal",
        "title": "Autophagy: tế bào tái chế thành phần cũ bên trong nó",
        "text": "Tăng mạnh khi nhịn ở động vật (Nobel 2016). Ở người chưa đo được chắc chắn; thử nghiệm năm 2025 chưa thấy tăng rõ."
      },
      {
        "id": "te-bao-goc", "topic": "te-bao", "from": 48, "to": 72, "level": "animal",
        "title": "Tái tạo tế bào gốc tạo máu",
        "text": "Thấy trên chuột nhịn 48-120 giờ nhiều chu kỳ, khi IGF-1 giảm. Ở người mới có dữ liệu sơ bộ."
      },
      {
        "id": "tuoi-tho", "topic": "lao-hoa", "from": 0, "to": 72, "level": "animal",
        "title": "Kéo dài tuổi thọ",
        "text": "Thấy ở giun, ruồi, chuột khi giảm năng lượng ăn vào. Ở người chưa thể đo tới cuối đời."
      },
      {
        "id": "nhip-lao-hoa", "topic": "lao-hoa", "from": 0, "to": 72, "level": "human-trial",
        "title": "Giảm calo 2 năm làm chậm nhẹ một chỉ số lão hoá",
        "text": "CALERIE (giảm calo hằng ngày, không phải nhịn theo giờ): DunedinPACE chậm khoảng 2-3%, các đồng hồ khác không đổi."
      },
      {
        "id": "tre-hoa", "topic": "lao-hoa", "from": 0, "to": 72, "level": "none",
        "title": "“Trẻ hoá”, đảo ngược tuổi sinh học",
        "text": "Chưa có thử nghiệm nào trên người cho thấy điều này."
      },
      {
        "id": "mat-co", "topic": "rui-ro", "from": 12, "to": 72, "level": "human-trial",
        "title": "Có thể mất thêm một ít cơ",
        "text": "Kiểu 16:8 trong 12 tuần mất thêm khoảng 0,47 kg khối nạc ở tay chân so với ăn 3 bữa; nhịn dài thì gan dùng cả axit amin để làm đường."
      },
      {
        "id": "ai-khong-nen", "topic": "rui-ro", "from": 0, "to": 72, "level": "human-observational",
        "title": "Không phải ai cũng nên nhịn",
        "text": "Người dùng insulin hoặc thuốc hạ đường huyết dễ bị hạ đường huyết; phụ nữ mang thai, trẻ em, người có tiền sử rối loạn ăn uống không nên tự nhịn."
      }
    ]
  },
  "day": {
    "mealHours": 4,
    "snackHours": 2,
    "deepAfter": 12,
    "schedules": [
      {
        "id": "mot-bua", "label": "1 bữa",
        "events": [{ "hour": 19, "kind": "meal", "label": "19h bữa tối" }],
        "note": "Một lần insulin nhô lên, mỗi ngày có khoảng nửa ngày đã nhịn quá 12 tiếng. Một bữa phải đủ đạm và vi chất. Theo nhịp sinh học, cùng bữa đó ăn sớm hơn thì đường huyết sau ăn thấp hơn."
      },
      {
        "id": "hai-bua", "label": "2 bữa",
        "events": [
          { "hour": 12, "kind": "meal", "label": "12h bữa trưa" },
          { "hour": 19, "kind": "meal", "label": "19h bữa tối" }
        ],
        "note": "Kiểu 16:8 phổ biến. Trong thử nghiệm TREAT, ăn từ 12h tới 20h suốt 12 tuần giảm cân không khác biệt có ý nghĩa so với ăn 3 bữa."
      },
      {
        "id": "ba-bua", "label": "3 bữa",
        "events": [
          { "hour": 7, "kind": "meal", "label": "7h bữa sáng" },
          { "hour": 12, "kind": "meal", "label": "12h bữa trưa" },
          { "hour": 19, "kind": "meal", "label": "19h bữa tối" }
        ],
        "note": "Khoảng nhịn dài nhất là qua đêm 12 giờ, mỗi đêm đều vào trạng thái sau hấp thu. Ăn rải hay dồn bữa, tiêu hao năng lượng 24 giờ như nhau."
      },
      {
        "id": "ba-bua-an-vat", "label": "3 bữa + ăn vặt",
        "events": [
          { "hour": 7, "kind": "meal", "label": "7h bữa sáng" },
          { "hour": 10, "kind": "snack", "label": "10h hoa quả" },
          { "hour": 12, "kind": "meal", "label": "12h bữa trưa" },
          { "hour": 15.5, "kind": "snack", "label": "15h30 trà sữa" },
          { "hour": 19, "kind": "meal", "label": "19h bữa tối" },
          { "hour": 22, "kind": "snack", "label": "22h bánh kẹo" }
        ],
        "note": "Sáu lần insulin nhô lên, phần lớn ngày ở trạng thái đang hấp thu, khoảng nhịn qua đêm còn 9 giờ. Vấn đề chính không phải số lần ăn mà là năng lượng và đường thêm vào (trà sữa, bánh kẹo), cộng thêm bữa 22h rơi vào lúc cơ thể dung nạp đường kém nhất trong ngày."
      }
    ]
  },
  "caption": "Các đường là mức tương đối để so hình dạng; điểm mốc dựa trên đo đạc ở người (tân tạo đường theo Landau 1996, thương số hô hấp theo Webber 1994, GH sau 24 giờ), phần giữa các mốc và giờ 0-4 là minh hoạ. Ở phần một ngày, “đang hấp thu” lấy khoảng 4 giờ sau bữa chính theo sách sinh lý học; 2 giờ cho ăn vặt là minh hoạ."
}$json$::jsonb,
    now()
FROM lesson WHERE slug = 'nhin-an-that-su-lam-gi-trong-co-the';

UPDATE lesson l SET current_published_version_id = v.id
FROM lesson_version v
WHERE v.lesson_id = l.id AND l.slug = 'nhin-an-that-su-lam-gi-trong-co-the' AND v.version_no = 1;

INSERT INTO source (lesson_version_id, position, title, publisher, url)
SELECT v.id, s.position, s.title, s.publisher, s.url
FROM lesson_version v
JOIN lesson l ON l.id = v.lesson_id AND l.slug = 'nhin-an-that-su-lam-gi-trong-co-the' AND v.version_no = 1
CROSS JOIN (VALUES
    (1, 'Metabolic states of the body (Anatomy and Physiology 24.5)', 'OpenStax', 'https://openstax.org/books/anatomy-and-physiology/pages/24-5-metabolic-states-of-the-body'),
    (2, 'Metabolic states of the body: the postabsorptive state', 'JoVE', 'https://app.jove.com/v/16231'),
    (3, 'Quantitation of hepatic glycogenolysis and gluconeogenesis in fasting humans with 13C NMR (Rothman và cộng sự)', 'Science (1991)', 'https://www.scilit.net/publications/823154d43e4cb3e4aeea4061be776fce'),
    (4, 'Contributions of gluconeogenesis to glucose production in the fasted state (Landau và cộng sự)', 'Journal of Clinical Investigation (1996)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC507441'),
    (5, 'Cardiovascular, metabolic and hormonal changes accompanying acute starvation in men and women (Webber, Macdonald)', 'British Journal of Nutrition (1994), PubMed', 'https://pubmed.ncbi.nlm.nih.gov/8172872/'),
    (6, 'Brain metabolism during fasting (Owen, Cahill và cộng sự)', 'Journal of Clinical Investigation (1967)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC292907'),
    (7, 'Liver and kidney metabolism during prolonged starvation (Owen và cộng sự)', 'Journal of Clinical Investigation (1969)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC535723'),
    (8, 'Fasting enhances growth hormone secretion and amplifies the complex rhythms of growth hormone secretion in man (Ho và cộng sự)', 'Journal of Clinical Investigation (1988)', 'https://pubmed.ncbi.nlm.nih.gov/3127426/'),
    (9, 'Effects of short-term fasting on the ghrelin/GH/IGF-1 axis in healthy humans: the role of ghrelin in the thrifty phenotype', 'PubMed Central (2022)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9387714'),
    (10, 'Resting energy expenditure in short-term starvation is increased as a result of an increase in serum norepinephrine (Zauner và cộng sự)', 'American Journal of Clinical Nutrition (2000), PubMed', 'https://pubmed.ncbi.nlm.nih.gov/10837292/'),
    (11, 'Spontaneous 24-h ghrelin secretion pattern in fasting subjects: maintenance of a meal-related pattern (Natalucci và cộng sự)', 'European Journal of Endocrinology (2005), PubMed', 'https://pubmed.ncbi.nlm.nih.gov/15941923/'),
    (12, 'The Nobel Prize in Physiology or Medicine 2016: Yoshinori Ohsumi', 'Nobel Assembly at Karolinska Institutet', 'https://nobelprize.org/prizes/medicine/2016/press-release/'),
    (13, 'Intermittent time-restricted eating may increase autophagic flux in humans: an exploratory analysis', 'Journal of Physiology (2025), PubMed', 'https://pubmed.ncbi.nlm.nih.gov/40345145/'),
    (14, 'Prolonged fasting reduces IGF-1/PKA to promote hematopoietic stem cell-based regeneration and reverse immunosuppression (Cheng và cộng sự)', 'Cell Stem Cell (2014)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4102383'),
    (15, 'Effect of long-term caloric restriction on DNA methylation measures of biological aging in healthy adults from the CALERIE trial (Waziry và cộng sự)', 'Nature Aging (2023)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10148951'),
    (16, 'Meal frequency and energy balance (Bellisle và cộng sự)', 'British Journal of Nutrition (1997), PubMed', 'https://pubmed.ncbi.nlm.nih.gov/9155494/'),
    (17, 'Calorie restriction with or without time-restricted eating in weight loss (Liu và cộng sự)', 'New England Journal of Medicine (2022), PubMed', 'https://pubmed.ncbi.nlm.nih.gov/35443107/'),
    (18, 'Time-restricted eating without calorie counting for weight loss in a racially diverse population', 'Annals of Internal Medicine (2023)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11192144'),
    (19, 'Effects of time-restricted eating on weight loss and other metabolic parameters: the TREAT randomized clinical trial (Lowe và cộng sự)', 'JAMA Internal Medicine (2020)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7522780'),
    (20, 'Caution against overinterpreting time-restricted eating results (Tinsley, Peterson, Horne)', 'JAMA Internal Medicine (2021)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9105781'),
    (21, 'Early time-restricted feeding improves insulin sensitivity, blood pressure, and oxidative stress even without weight loss in men with prediabetes (Sutton và cộng sự)', 'Cell Metabolism (2018)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5990470/'),
    (22, 'Endogenous circadian system and circadian misalignment impact glucose tolerance via separate mechanisms in humans (Morris và cộng sự)', 'PNAS (2015)', 'https://pmc.ncbi.nlm.nih.gov/articles/4418873'),
    (23, 'Late isocaloric eating increases hunger, decreases energy expenditure, and modifies metabolic pathways (Vujović và cộng sự)', 'Cell Metabolism (2022), PubMed', 'https://pubmed.ncbi.nlm.nih.gov/36198293/'),
    (24, 'Fasting safely with diabetes', 'NIDDK', 'https://www.niddk.nih.gov/health-information/professionals/diabetes-discoveries-practice/2020/fasting-safely-with-diabetes')
) AS s (position, title, publisher, url);

INSERT INTO quiz_question (lesson_version_id, position, text, options_json, correct_index, explanation)
SELECT v.id, q.position, q.text, q.options::jsonb, q.correct_index, q.explanation
FROM lesson_version v
JOIN lesson l ON l.id = v.lesson_id AND l.slug = 'nhin-an-that-su-lam-gi-trong-co-the' AND v.version_no = 1
CROSS JOIN (VALUES
    (1, 'Khoảng bao lâu sau bữa ăn thì cơ thể chuyển sang trạng thái sau hấp thu?',
        '["Khoảng 4 giờ", "Khoảng 16 giờ", "Khoảng 3 ngày"]',
        0, 'Trạng thái sau hấp thu thường bắt đầu khoảng 4 giờ sau bữa ăn; ai ngủ qua đêm cũng đã đi qua nó.'),
    (2, 'Trong 2-3 ngày đầu nhịn ăn, tiêu hao năng lượng lúc nghỉ thường thế nào?',
        '["Không giảm, thậm chí tăng nhẹ", "Giảm mạnh vì cơ thể vào chế độ đói", "Giảm còn một nửa"]',
        0, 'Ở người gầy, tiêu hao lúc nghỉ tăng từ ngày 1 tới ngày 3, đi cùng noradrenaline tăng.'),
    (3, 'Bằng chứng “nhịn ăn làm tăng autophagy” hiện chủ yếu đến từ đâu?',
        '["Động vật và tế bào; ở người còn hạn chế", "Nhiều thử nghiệm lớn trên người", "Chưa từng được nghiên cứu"]',
        0, 'Autophagy tăng mạnh khi nhịn ở động vật; ở người khó đo, thử nghiệm năm 2025 chưa thấy tăng rõ.'),
    (4, 'Trong thử nghiệm 12 tháng trên NEJM 2022, ăn trong khung 8 giờ kèm giảm calo so với chỉ giảm calo thì sao?',
        '["Giảm cân, giảm mỡ không hơn", "Giảm cân gấp đôi", "Tăng cân"]',
        0, 'Hai nhóm giảm tương đương; nhịn theo giờ hiệu quả chủ yếu vì giúp ăn ít đi.')
) AS q (position, text, options, correct_index, explanation);
