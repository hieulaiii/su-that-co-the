package dev.laihieudev.bodyatlas.identity.user;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Spring Data JPA: chỉ khai báo interface, Spring tự sinh code truy vấn từ TÊN HÀM.
 * {@code findByEmail} → {@code SELECT ... FROM app_user WHERE email = ?}. Đây là kiểu "Model.find" bạn quen bên Node.
 * Kế thừa JpaRepository có sẵn save, findById, deleteById...
 */
public interface AppUserRepository extends JpaRepository<AppUser, Long> {

    Optional<AppUser> findByEmail(String email);

    boolean existsByEmail(String email);
}
