package dev.laihieudev.bodyatlas.identity.web;

import dev.laihieudev.bodyatlas.identity.user.AppUser;
import dev.laihieudev.bodyatlas.identity.user.Role;
import java.util.List;

/** Thông tin người dùng trả về cho frontend. KHÔNG bao giờ chứa password_hash. */
public record MeView(long id, String email, String displayName, List<String> roles) {

    static MeView of(AppUser user) {
        return new MeView(
                user.id(),
                user.email(),
                user.displayName(),
                user.roles().stream().map(Role::name).sorted().toList());
    }
}
