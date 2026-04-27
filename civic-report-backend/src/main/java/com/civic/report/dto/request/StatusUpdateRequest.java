package com.civic.report.dto.request;

import com.civic.report.enums.ReportStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class StatusUpdateRequest {

    @NotNull(message = "Status is required")
    private ReportStatus status;

    private String note;
}
