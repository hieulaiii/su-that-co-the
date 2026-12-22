/**
 * Module TÀI KHOẢN: đăng ký, đăng nhập, phiên đăng nhập (JWT trong cookie httpOnly), vai trò.
 *
 * <p>API công khai cho module khác chỉ có {@link dev.laihieudev.bodyatlas.identity.AuthenticatedUser}
 * (ai đang gọi request). Mọi thứ còn lại (entity, mật khẩu, token) là nội bộ. Xem ADR 0007.
 */
@ApplicationModule(displayName = "Tài khoản")
@NullMarked
package dev.laihieudev.bodyatlas.identity;

import org.jspecify.annotations.NullMarked;
import org.springframework.modulith.ApplicationModule;
