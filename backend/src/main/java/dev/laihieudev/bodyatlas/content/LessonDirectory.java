package dev.laihieudev.bodyatlas.content;

import java.util.Collection;
import java.util.Map;
import java.util.Optional;

/**
 * Cửa sổ chỉ-đọc mà module content mở cho module khác: "bài này có tồn tại không, id là gì, tên là gì".
 *
 * <p>Module learning cần biết slug → id bài học, nhưng KHÔNG được tự viết SQL vào bảng {@code lesson}
 * (bảng đó thuộc content). Nó gọi interface này. Nhờ vậy content đổi cấu trúc bảng thoải mái,
 * miễn là interface giữ nguyên. Spring Modulith (ModularityTest) kiểm tra không ai đi vòng qua.
 */
public interface LessonDirectory {

    /** Bài đang được xuất bản theo slug. Bài chỉ có trong danh mục (đang soạn) → empty. */
    Optional<LessonRef> findPublished(String slug);

    /** Tra nhiều bài một lần (tránh N truy vấn khi hiển thị danh sách tiến độ). */
    Map<Long, LessonRef> findByIds(Collection<Long> ids);

    record LessonRef(long id, String slug, String question) {}
}
