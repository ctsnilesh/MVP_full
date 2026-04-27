package com.civic.report.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AnalyticsResponse {

    private long totalReports;
    private long openReports;
    private long resolvedReports;
    private long rejectedReports;
    private long todayReports;
    private long thisWeekReports;
    private Double avgResolutionTimeHours;

    private Map<String, Long> reportsByStatus;
    private Map<String, Long> reportsByCategory;
    private Map<String, Long> reportsByDepartment;
    private Map<String, Long> reportsByPriority;

    private List<DailyCount> dailyTrend;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DailyCount {
        private String date;
        private long count;
    }
}
