package com.civic.report.repository;

import com.civic.report.entity.Report;
import com.civic.report.enums.ReportPriority;
import com.civic.report.enums.ReportStatus;
import org.springframework.data.jpa.domain.Specification;

public class ReportSpecification {

    public static Specification<Report> withFilters(
            ReportStatus status,
            ReportPriority priority,
            Long categoryId,
            Long departmentId,
            String search) {

        return Specification
            .where(hasStatus(status))
            .and(hasPriority(priority))
            .and(hasCategory(categoryId))
            .and(hasDepartment(departmentId))
            .and(matchesSearch(search));
    }

    private static Specification<Report> hasStatus(ReportStatus status) {
        return (root, query, cb) ->
            status == null ? null : cb.equal(root.get("status"), status);
    }

    private static Specification<Report> hasPriority(ReportPriority priority) {
        return (root, query, cb) ->
            priority == null ? null : cb.equal(root.get("priority"), priority);
    }

    private static Specification<Report> hasCategory(Long categoryId) {
        return (root, query, cb) ->
            categoryId == null ? null : cb.equal(root.get("category").get("id"), categoryId);
    }

    private static Specification<Report> hasDepartment(Long departmentId) {
        return (root, query, cb) ->
            departmentId == null ? null : cb.equal(root.get("assignedDepartment").get("id"), departmentId);
    }

    private static Specification<Report> matchesSearch(String search) {
        return (root, query, cb) -> {
            if (search == null || search.isBlank()) return null;
            String pattern = "%" + search.toLowerCase() + "%";
            return cb.or(
                cb.like(cb.lower(root.get("title")), pattern),
                cb.like(cb.lower(root.get("referenceNo")), pattern)
            );
        };
    }
}
