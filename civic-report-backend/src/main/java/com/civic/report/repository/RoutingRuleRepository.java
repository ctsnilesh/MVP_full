package com.civic.report.repository;

import com.civic.report.entity.RoutingRule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RoutingRuleRepository extends JpaRepository<RoutingRule, Long> {

    List<RoutingRule> findByIsActiveTrueOrderByRuleOrderAsc();

    List<RoutingRule> findByCategoryIdAndIsActiveTrue(Long categoryId);

    List<RoutingRule> findByDepartmentId(Long departmentId);
}
