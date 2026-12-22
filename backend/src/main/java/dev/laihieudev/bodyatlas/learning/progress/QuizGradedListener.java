package dev.laihieudev.bodyatlas.learning.progress;

import dev.laihieudev.bodyatlas.content.QuizGraded;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.event.TransactionalEventListener;

/**
 * Nghe {@link QuizGraded} từ module content.
 *
 * <ul>
 *   <li>{@code @TransactionalEventListener} (mặc định AFTER_COMMIT): chỉ chạy khi việc chấm đã commit xong.
 *       Chấm thất bại/rollback thì không lưu gì.
 *   <li>{@code REQUIRES_NEW}: lúc này transaction của bên phát đã kết thúc, phải mở transaction mới để ghi.
 *       (Spring Modulith gói đúng bộ ba này thành {@code @ApplicationModuleListener}, thêm chạy bất đồng bộ.)
 *   <li>try/catch: lưu tiến độ lỗi KHÔNG được làm hỏng kết quả chấm mà người dùng đang chờ.
 *       Đánh đổi: mất một bản ghi lịch sử (ghi log để biết). Muốn không mất thì dùng Event Publication Registry
 *       của Spring Modulith (lưu sự kiện vào DB và thử lại) — chưa cần ở quy mô này.
 * </ul>
 */
@Component
class QuizGradedListener {

    private static final Logger log = LoggerFactory.getLogger(QuizGradedListener.class);

    private final LearningProgressService progress;

    QuizGradedListener(LearningProgressService progress) {
        this.progress = progress;
    }

    @TransactionalEventListener
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    void on(QuizGraded event) {
        try {
            progress.record(event);
        } catch (RuntimeException e) {
            log.warn("Không lưu được kết quả quiz (user {}, lesson {})", event.userId(), event.lessonId(), e);
        }
    }
}
