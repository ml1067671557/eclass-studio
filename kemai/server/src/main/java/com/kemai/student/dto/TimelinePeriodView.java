package com.kemai.student.dto;

import java.util.List;

public record TimelinePeriodView(
        Long id,
        String name,
        String startLabel,
        String endLabel,
        String summary,
        String capital,
        List<String> events,
        String influence,
        List<String> people,
        Long mapId,
        String mapName,
        List<String> sources
) {
}