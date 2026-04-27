package com.civic.report.dto.response;

import com.civic.report.entity.Report;
import com.civic.report.enums.ReportPriority;
import com.civic.report.enums.ReportStatus;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class ReportSummaryResponse {

    private Long id;
    private String referenceNo;
    private String title;
    private ReportStatus status;
    private ReportPriority priority;
    private BigDecimal latitude;
    private BigDecimal longitude;
    private String address;
    private int upvoteCount;
    private String categoryName;
    private String categoryColor;
    private String citizenName;
    private String assignedDepartmentName;
    private LocalDateTime createdAt;

    public static ReportSummaryResponse from(Report report) {
        ReportSummaryResponse dto = new ReportSummaryResponse();
        dto.setId(report.getId());
        dto.setReferenceNo(report.getReferenceNo());
        dto.setTitle(report.getTitle());
        dto.setStatus(report.getStatus());
        dto.setPriority(report.getPriority());
        dto.setLatitude(report.getLatitude());
        dto.setLongitude(report.getLongitude());
        dto.setAddress(report.getAddress());
        dto.setUpvoteCount(report.getUpvoteCount());
        dto.setCategoryName(report.getCategory().getName());
        dto.setCategoryColor(report.getCategory().getColorHex());
        dto.setCitizenName(report.getCitizen().getFullName());
        if (report.getAssignedDepartment() != null) {
            dto.setAssignedDepartmentName(report.getAssignedDepartment().getName());
        }
        dto.setCreatedAt(report.getCreatedAt());
        return dto;
    }
}
