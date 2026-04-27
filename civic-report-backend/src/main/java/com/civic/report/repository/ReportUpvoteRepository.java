package com.civic.report.repository;

import com.civic.report.entity.ReportUpvote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ReportUpvoteRepository extends JpaRepository<ReportUpvote, Long> {

    boolean existsByReportIdAndUserId(Long reportId, Long userId);

    Optional<ReportUpvote> findByReportIdAndUserId(Long reportId, Long userId);

    long countByReportId(Long reportId);
}
