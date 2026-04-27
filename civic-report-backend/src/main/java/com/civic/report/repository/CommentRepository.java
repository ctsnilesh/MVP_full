package com.civic.report.repository;

import com.civic.report.entity.Comment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CommentRepository extends JpaRepository<Comment, Long> {

    List<Comment> findByReportIdOrderByCreatedAtAsc(Long reportId);

    List<Comment> findByReportIdAndIsInternalFalseOrderByCreatedAtAsc(Long reportId);
}
