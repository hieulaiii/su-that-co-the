/**
 * Null-safety theo JSpecify (Spring Framework 7 dùng chuẩn này).
 *
 * <p>{@code @NullMarked}: mọi kiểu trong package mặc định là KHÔNG null. Chỗ nào được phép null
 * phải ghi rõ {@code @Nullable}. IDE và các công cụ như NullAway sẽ cảnh báo khi vi phạm.
 */
@NullMarked
package dev.laihieudev.bodyatlas;

import org.jspecify.annotations.NullMarked;
