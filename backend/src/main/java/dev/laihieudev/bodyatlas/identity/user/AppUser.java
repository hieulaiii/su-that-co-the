package dev.laihieudev.bodyatlas.identity.user;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.EnumSet;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;
import org.jspecify.annotations.Nullable;

/**
 * Entity JPA đầu tiên của dự án: một object Java ↔ một dòng trong bảng {@code app_user}.
 *
 * <p>So với read model ở module content (SQL tay → record), entity "được quản lý": Hibernate theo dõi thay đổi,
 * {@code repository.save(user)} tự sinh INSERT/UPDATE. Hợp với đường GHI có quy tắc nghiệp vụ.
 *
 * <p>Quy ước:
 *
 * <ul>
 *   <li>Constructor rỗng {@code protected}: chỉ để Hibernate dùng khi đọc từ DB.
 *   <li>Không có setter tuỳ tiện: muốn tạo user phải đi qua {@link #register} để đảm bảo dữ liệu hợp lệ.
 *   <li>Không bao giờ trả entity ra API (lộ password_hash); controller trả record riêng.
 * </ul>
 */
@Entity
@Table(name = "app_user")
public class AppUser {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY) // DB tự sinh id (cột IDENTITY)
    private @Nullable Long id;

    @Column(nullable = false)
    private String email;

    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    @Column(name = "display_name", nullable = false)
    private String displayName;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    /**
     * Bảng phụ user_role. EAGER vì lần nào dùng user cũng cần vai trò (để ký token, kiểm quyền)
     * và mỗi người chỉ có vài vai trò → không lo tải thừa.
     */
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "user_role", joinColumns = @JoinColumn(name = "user_id"))
    @Column(name = "role", nullable = false)
    @Enumerated(EnumType.STRING)
    private Set<Role> roles = new HashSet<>();

    protected AppUser() {
        // dành cho Hibernate
        this.email = "";
        this.passwordHash = "";
        this.displayName = "";
        this.createdAt = Instant.EPOCH;
    }

    private AppUser(String email, String passwordHash, String displayName, Instant createdAt) {
        this.email = email;
        this.passwordHash = passwordHash;
        this.displayName = displayName;
        this.createdAt = createdAt;
        this.roles.add(Role.USER);
    }

    /** Tạo tài khoản mới với vai trò USER. Mật khẩu phải được băm TRƯỚC khi gọi hàm này. */
    public static AppUser register(String email, String passwordHash, String displayName, Instant now) {
        return new AppUser(normalizeEmail(email), passwordHash, displayName.strip(), now);
    }

    /** "  An@Gmail.COM " → "an@gmail.com": một người không thể có 2 tài khoản chỉ khác hoa/thường. */

    public static Appuser register(String email, String passwordHash, String displayName, Instant now) {
        return new App
    }

    public static String normalizeEmail(String email) {
        return email.strip().toLowerCase(Locale.ROOT);
    }

    public long id() {
        if (id == null) {
            throw new IllegalStateException("User chưa được lưu vào DB nên chưa có id");
        }
        return id;
    }

    public String email() {
        return email;
    }

    public String passwordHash() {
        return passwordHash;
    }

    public String displayName() {
        return displayName;
    }

    public Set<Role> roles() {
        return roles.isEmpty() ? Set.of() : Set.copyOf(EnumSet.copyOf(roles));
    }
}
