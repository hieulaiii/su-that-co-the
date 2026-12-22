package dev.laihieudev.bodyatlas.identity;

import java.util.Set;

/**
 * Người dùng đã đăng nhập của request hiện tại — "principal" trong Spring Security.
 *
 * <p>Controller ở module khác nhận nó bằng {@code @AuthenticationPrincipal AuthenticatedUser user}
 * (null nếu chưa đăng nhập), không cần biết token, cookie hay bảng app_user.
 *
 * @param id    id trong bảng app_user (cũng là "sub" của JWT)
 * @param roles tên vai trò không có tiền tố, ví dụ "USER", "EDITOR"
 */
public record AuthenticatedUser(long id, Set<String> roles) {

    public AuthenticatedUser {
        roles = Set.copyOf(roles);
    }

    public boolean hasRole(String role) {
        return roles.contains(role);
    }
}
