package com.civic.report.repository;

import com.civic.report.entity.Report;
import com.civic.report.enums.ReportPriority;
import com.civic.report.enums.ReportStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface ReportRepository extends JpaRepository<Report, Long>, JpaSpecificationExecutor<Report> {

    Optional<Report> findByReferenceNo(String referenceNo);

    List<Report> findByCitizenId(Long citizenId);

    Page<Report> findByCitizenId(Long citizenId, Pageable pageable);

    Page<Report> findByStatus(ReportStatus status, Pageable pageable);

    Page<Report> findByPriority(ReportPriority priority, Pageable pageable);

    Page<Report> findByAssignedDepartmentId(Long departmentId, Pageable pageable);

    Page<Report> findByAssignedStaffId(Long staffId, Pageable pageable);

    Page<Report> findByCategoryId(Long categoryId, Pageable pageable);


    long countByStatus(ReportStatus status);

    long countByPriority(ReportPriority priority);

    @Query("SELECT COUNT(r) FROM Report r WHERE r.createdAt >= :since")
    long countSince(@Param("since") LocalDateTime since);

    @Query("SELECT r.category.name, COUNT(r) FROM Report r GROUP BY r.category.name ORDER BY COUNT(r) DESC")
    List<Object[]> countByCategory();

    @Query("SELECT r.status, COUNT(r) FROM Report r GROUP BY r.status")
    List<Object[]> countGroupedByStatus();

    @Query("SELECT r.assignedDepartment.name, COUNT(r) FROM Report r WHERE r.assignedDepartment IS NOT NULL GROUP BY r.assignedDepartment.name")
    List<Object[]> countByDepartment();

    @Query("SELECT AVG(TIMESTAMPDIFF(HOUR, r.createdAt, r.resolvedAt)) FROM Report r WHERE r.resolvedAt IS NOT NULL")
    Double averageResolutionTimeHours();

    @Query("SELECT r FROM Report r WHERE r.createdAt BETWEEN :from AND :to")
    List<Report> findBetweenDates(@Param("from") LocalDateTime from, @Param("to") LocalDateTime to);
}
