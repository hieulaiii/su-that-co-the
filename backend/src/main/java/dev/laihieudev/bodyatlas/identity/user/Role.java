package dev.laihieudev.bodyatlas.identity.user;

/** Vai trò theo SPEC 6.1. Thêm giá trị mới phải cập nhật CHECK trong bảng user_role (migration mới). */
public enum Role {
    USER,
    EDITOR,
    REVIEWER,
    ADMIN
}
