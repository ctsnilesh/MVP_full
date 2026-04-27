package com.civic.report.service;

import com.civic.report.dto.response.AnalyticsResponse;
import com.civic.report.enums.ReportPriority;
import com.civic.report.enums.ReportStatus;
import com.civic.report.repository.ReportRepository;
import com.civic.report.repository.ReportSpecification;
import lombok.RequiredArgsConstructor;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final ReportRepository reportRepository;

    /** Global dashboard stats (no filter) */
    @Transactional(readOnly = true)
    public AnalyticsResponse getDashboardStats() {
        return getDashboardStats(null);
    }

    /** Dashboard stats — optionally scoped to a department */
    @Transactional(readOnly = true)
    public AnalyticsResponse getDashboardStats(Long departmentId) {
        AnalyticsResponse stats = new AnalyticsResponse();

        LocalDateTime today     = LocalDate.now().atStartOfDay();
        LocalDateTime weekStart = LocalDate.now().with(DayOfWeek.MONDAY).atStartOfDay();

        if (departmentId != null) {
            // ── Department-scoped stats ──────────────────────────────
            Specification<com.civic.report.entity.Report> deptSpec =
                    ReportSpecification.withFilters(null, null, null, departmentId, null);

            stats.setTotalReports(reportRepository.count(deptSpec));
            stats.setOpenReports(
                reportRepository.count(ReportSpecification.withFilters(ReportStatus.SUBMITTED,     null, null, departmentId, null))
              + reportRepository.count(ReportSpecification.withFilters(ReportStatus.ACKNOWLEDGED,  null, null, departmentId, null))
              + reportRepository.count(ReportSpecification.withFilters(ReportStatus.IN_PROGRESS,   null, null, departmentId, null)));
            stats.setResolvedReports(reportRepository.count(
                    ReportSpecification.withFilters(ReportStatus.RESOLVED, null, null, departmentId, null)));
            stats.setRejectedReports(reportRepository.count(
                    ReportSpecification.withFilters(ReportStatus.REJECTED, null, null, departmentId, null)));

            stats.setTodayReports(reportRepository.count(
                deptSpec.and((root, q, cb) -> cb.greaterThanOrEqualTo(root.get("createdAt"), today))));
            stats.setThisWeekReports(reportRepository.count(
                deptSpec.and((root, q, cb) -> cb.greaterThanOrEqualTo(root.get("createdAt"), weekStart))));
            stats.setAvgResolutionTimeHours(null);

            // By status breakdown
            Map<String, Long> byStatus = new LinkedHashMap<>();
            for (ReportStatus s : ReportStatus.values()) {
                long c = reportRepository.count(ReportSpecification.withFilters(s, null, null, departmentId, null));
                if (c > 0) byStatus.put(s.name(), c);
            }
            stats.setReportsByStatus(byStatus);

            // By priority breakdown
            Map<String, Long> byPriority = new LinkedHashMap<>();
            for (ReportPriority p : ReportPriority.values()) {
                long c = reportRepository.count(ReportSpecification.withFilters(null, p, null, departmentId, null));
                if (c > 0) byPriority.put(p.name(), c);
            }
            stats.setReportsByPriority(byPriority);

            stats.setReportsByCategory(new LinkedHashMap<>());
            stats.setReportsByDepartment(new LinkedHashMap<>());
            stats.setDailyTrend(buildDailyTrendForDept(30, departmentId));

        } else {
            // ── Global stats ─────────────────────────────────────────
            stats.setTotalReports(reportRepository.count());
            stats.setOpenReports(reportRepository.countByStatus(ReportStatus.SUBMITTED)
                    + reportRepository.countByStatus(ReportStatus.ACKNOWLEDGED)
                    + reportRepository.countByStatus(ReportStatus.IN_PROGRESS));
            stats.setResolvedReports(reportRepository.countByStatus(ReportStatus.RESOLVED));
            stats.setRejectedReports(reportRepository.countByStatus(ReportStatus.REJECTED));

            stats.setTodayReports(reportRepository.countSince(today));
            stats.setThisWeekReports(reportRepository.countSince(weekStart));
            stats.setAvgResolutionTimeHours(reportRepository.averageResolutionTimeHours());

            Map<String, Long> byStatus = new LinkedHashMap<>();
            for (Object[] row : reportRepository.countGroupedByStatus()) {
                byStatus.put(row[0].toString(), (Long) row[1]);
            }
            stats.setReportsByStatus(byStatus);

            Map<String, Long> byCategory = new LinkedHashMap<>();
            for (Object[] row : reportRepository.countByCategory()) {
                byCategory.put(row[0].toString(), (Long) row[1]);
            }
            stats.setReportsByCategory(byCategory);

            Map<String, Long> byDept = new LinkedHashMap<>();
            for (Object[] row : reportRepository.countByDepartment()) {
                byDept.put(row[0].toString(), (Long) row[1]);
            }
            stats.setReportsByDepartment(byDept);

            Map<String, Long> byPriority = new LinkedHashMap<>();
            for (ReportPriority p : ReportPriority.values()) {
                byPriority.put(p.name(), reportRepository.countByPriority(p));
            }
            stats.setReportsByPriority(byPriority);

            stats.setDailyTrend(buildDailyTrend(30));
        }

        return stats;
    }

    // ── Trend builders ──────────────────────────────────────────────────

    private List<AnalyticsResponse.DailyCount> buildDailyTrend(int days) {
        LocalDateTime from = LocalDate.now().minusDays(days - 1L).atStartOfDay();
        LocalDateTime to   = LocalDateTime.now();

        List<com.civic.report.entity.Report> reports = reportRepository.findBetweenDates(from, to);
        return trendFromReports(reports, days);
    }

    private List<AnalyticsResponse.DailyCount> buildDailyTrendForDept(int days, Long departmentId) {
        LocalDateTime from = LocalDate.now().minusDays(days - 1L).atStartOfDay();
        LocalDateTime to   = LocalDateTime.now();

        Specification<com.civic.report.entity.Report> spec =
            ReportSpecification.withFilters(null, null, null, departmentId, null)
                .and((root, q, cb) -> cb.between(root.get("createdAt"), from, to));

        List<com.civic.report.entity.Report> reports = reportRepository.findAll(spec);
        return trendFromReports(reports, days);
    }

    private List<AnalyticsResponse.DailyCount> trendFromReports(
            List<com.civic.report.entity.Report> reports, int days) {
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("yyyy-MM-dd");
        Map<String, Long> countMap = reports.stream()
                .collect(Collectors.groupingBy(
                        r -> r.getCreatedAt().toLocalDate().format(fmt),
                        Collectors.counting()));

        List<AnalyticsResponse.DailyCount> trend = new ArrayList<>();
        for (int i = days - 1; i >= 0; i--) {
            String date = LocalDate.now().minusDays(i).format(fmt);
            trend.add(new AnalyticsResponse.DailyCount(date, countMap.getOrDefault(date, 0L)));
        }
        return trend;
    }
}
