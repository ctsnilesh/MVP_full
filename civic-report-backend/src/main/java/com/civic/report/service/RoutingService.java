package com.civic.report.service;

import com.civic.report.entity.Department;
import com.civic.report.entity.Report;
import com.civic.report.entity.RoutingRule;
import com.civic.report.repository.RoutingRuleRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class RoutingService {

    private final RoutingRuleRepository routingRuleRepository;

    /**
     * Automatically determines which department should handle this report.
     * Rules are evaluated in ruleOrder (ascending).
     * Matching priority: category match > keyword match > default (first active rule).
     */
    public Optional<Department> resolveRoutingDepartment(Report report) {
        List<RoutingRule> rules = routingRuleRepository.findByIsActiveTrueOrderByRuleOrderAsc();

        // 1st pass: match by category
        for (RoutingRule rule : rules) {
            if (rule.getCategory() != null &&
                rule.getCategory().getId().equals(report.getCategory().getId())) {
                log.debug("Routing report {} by category rule → dept {}",
                        report.getReferenceNo(), rule.getDepartment().getName());
                return Optional.of(rule.getDepartment());
            }
        }

        // 2nd pass: keyword match in title or description
        if (report.getTitle() != null || report.getDescription() != null) {
            String haystack = ((report.getTitle() != null ? report.getTitle() : "") + " " +
                               (report.getDescription() != null ? report.getDescription() : "")).toLowerCase();
            for (RoutingRule rule : rules) {
                if (rule.getKeyword() != null && !rule.getKeyword().isBlank()) {
                    if (haystack.contains(rule.getKeyword().toLowerCase())) {
                        log.debug("Routing report {} by keyword '{}' → dept {}",
                                report.getReferenceNo(), rule.getKeyword(), rule.getDepartment().getName());
                        return Optional.of(rule.getDepartment());
                    }
                }
            }
        }

        // 3rd pass: fallback — first active rule
        if (!rules.isEmpty()) {
            log.debug("Routing report {} via fallback rule → dept {}",
                    report.getReferenceNo(), rules.get(0).getDepartment().getName());
            return Optional.of(rules.get(0).getDepartment());
        }

        return Optional.empty();
    }
}
