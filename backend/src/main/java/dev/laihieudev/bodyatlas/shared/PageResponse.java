package dev.laihieudev.bodyatlas.shared;

import java.util.List;

/**
 * Hình dạng JSON cho mọi danh sách có phân trang.
 *
 * <p>Vì sao không trả thẳng {@code Page<T>} của Spring Data? JSON của nó lộ chi tiết nội bộ (pageable, sort...)
 * và có thể đổi giữa các phiên bản Spring → frontend vỡ. Tự định nghĩa = hợp đồng API do mình kiểm soát.
 *
 * @param items      phần tử của trang hiện tại
 * @param page       số trang, bắt đầu từ 0
 * @param size       số phần tử tối đa mỗi trang
 * @param totalItems tổng số phần tử khớp bộ lọc
 * @param totalPages tổng số trang
 */
public record PageResponse<T>(List<T> items, int page, int size, long totalItems, int totalPages) {

    public PageResponse {
        items = List.copyOf(items);
    }

    public static <T> PageResponse<T> of(List<T> items, int page, int size, long totalItems) {
        int totalPages = (int) Math.ceilDiv(totalItems, (long) size);
        return new PageResponse<>(items, page, size, totalItems, totalPages);
    }
}
