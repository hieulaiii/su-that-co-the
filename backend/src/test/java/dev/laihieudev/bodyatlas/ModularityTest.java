package dev.laihieudev.bodyatlas;

import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;

/**
 * "Kiến trúc là code": test này fail nếu module A dùng class nội bộ của module B,
 * hoặc nếu các module phụ thuộc vòng tròn.
 *
 * <p>Ở M0 chưa có module nào nên test luôn xanh; từ M2 trở đi nó bắt đầu có tác dụng.
 */
class ModularityTest {

    @Test
    void verifiesModuleBoundaries() {
        ApplicationModules.of(BodyAtlasApplication.class).verify();
    }
}
