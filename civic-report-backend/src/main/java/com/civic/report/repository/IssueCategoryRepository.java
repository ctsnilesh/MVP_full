package com.civic.report.repository;

import com.civic.report.entity.IssueCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface IssueCategoryRepository extends JpaRepository<IssueCategory, Long> {

    Optional<IssueCategory> findByName(String name);

    boolean existsByName(String name);

    List<IssueCategory> findByIsActiveTrue();
}
