package com.civic.report.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class AssignmentRequest {

    @NotNull(message = "Department is required")
    private Long departmentId;

    private Long staffId;

    private LocalDateTime dueDate;

    private String notes;
}
