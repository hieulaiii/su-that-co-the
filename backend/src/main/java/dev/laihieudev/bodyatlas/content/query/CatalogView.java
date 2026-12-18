package dev.laihieudev.bodyatlas.content.query;

import java.util.List;

/** Hai trục phân loại của trang chủ: hệ cơ quan và tình huống đời sống. */
public record CatalogView(List<TopicView> systems, List<LifeContextView> contexts) {}
