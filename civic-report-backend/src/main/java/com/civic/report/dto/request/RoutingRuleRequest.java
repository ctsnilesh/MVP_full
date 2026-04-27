package com.civic.report.dto.request;

import com.civic.report.enums.ReportPriority;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class RoutingRuleRequest {

    private Long categoryId;

    private String keyword;

    @NotNull(message = "Department is required")
    private Long departmentId;

    private ReportPriority priorityLevel;

    private int ruleOrder = 0;

    private boolean active = true;
}
