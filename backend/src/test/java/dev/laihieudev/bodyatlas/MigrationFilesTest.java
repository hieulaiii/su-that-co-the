package dev.laihieudev.bodyatlas;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;

/**
 * Kiểm tra tĩnh các file migration — chạy trong mili-giây, không cần Docker.
 *
 * <p>Bài học từ M2: Flyway coi chuỗi đô-la + ngoặc nhọn là placeholder (biến thay thế) ở MỌI chỗ trong file,
 * kể cả trong chuỗi JSON và chú thích. psql không có tính năng này nên chạy thử bằng psql không phát hiện ra;
 * chỉ đến khi app khởi động mới lỗi "No value provided for placeholder" và mọi integration test đều đỏ.
 */
class MigrationFilesTest {

    private static final Path MIGRATIONS = Path.of("src/main/resources/db/migration");

    @Test
    void khôngChứaCúPhápPlaceholderCủaFlyway() throws IOException {
        for (Path file : migrationFiles()) {
            String sql = Files.readString(file, StandardCharsets.UTF_8);
            assertThat(sql)
                    .as("%s chứa chuỗi mà Flyway hiểu là placeholder; hãy xuống dòng hoặc thêm khoảng trắng", file)
                    .doesNotContain("$" + "{");
        }
    }

    @Test
    void tênFileĐúngQuyƯớcVàKhôngTrùngPhiênBản() throws IOException {
        List<String> versions = migrationFiles().stream()
                .map(f -> f.getFileName().toString())
                .peek(name -> assertThat(name).matches("V\\d+__[a-z0-9_]+\\.sql"))
                .map(name -> name.substring(0, name.indexOf("__")))
                .toList();
        assertThat(versions).doesNotHaveDuplicates();
    }

    private static List<Path> migrationFiles() throws IOException {
        try (Stream<Path> files = Files.list(MIGRATIONS)) {
            return files.filter(f -> f.toString().endsWith(".sql")).sorted().toList();
        }
    }
}
