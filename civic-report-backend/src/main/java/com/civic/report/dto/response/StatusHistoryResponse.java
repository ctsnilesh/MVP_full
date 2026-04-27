package com.civic.report.dto.response;

import com.civic.report.entity.ReportStatusHistory;
import com.civic.report.enums.ReportStatus;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class StatusHistoryResponse {

    private Long id;
    private ReportStatus oldStatus;
    private ReportStatus newStatus;
    private String note;
    private String changedBy;
    private LocalDateTime changedAt;

    public static StatusHistoryResponse from(ReportStatusHistory history) {
        StatusHistoryResponse dto = new StatusHistoryResponse();
        dto.setId(history.getId());
        dto.setOldStatus(history.getOldStatus());
        dto.setNewStatus(history.getNewStatus());
        dto.setNote(history.getNote());
        dto.setChangedBy(history.getChangedBy().getFullName());
        dto.setChangedAt(history.getChangedAt());
        return dto;
    }
}
