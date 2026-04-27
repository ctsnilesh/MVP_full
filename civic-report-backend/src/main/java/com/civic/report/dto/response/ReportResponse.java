package com.civic.report.dto.response;

import com.civic.report.entity.Report;
import com.civic.report.enums.ReportPriority;
import com.civic.report.enums.ReportStatus;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Data
public class ReportResponse {

    private Long id;
    private String referenceNo;
    private String title;
    private String description;
    private ReportStatus status;
    private ReportPriority priority;
    private BigDecimal latitude;
    private BigDecimal longitude;
    private String address;
    private int upvoteCount;

    // Citizen info
    private Long citizenId;
    private String citizenName;
    private String citizenEmail;

    // Category
    private Long categoryId;
    private String categoryName;
    private String categoryColor;

    // Department
    private Long assignedDepartmentId;
    private String assignedDepartmentName;

    // Staff
    private Long assignedStaffId;
    private String assignedStaffName;

    private LocalDateTime resolvedAt;
    private String rejectedReason;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    private List<MediaResponse> mediaFiles;
    private List<CommentResponse> comments;
    private List<StatusHistoryResponse> statusHistory;

    public static ReportResponse from(Report report) {
        ReportResponse dto = new ReportResponse();
        dto.setId(report.getId());
        dto.setReferenceNo(report.getReferenceNo());
        dto.setTitle(report.getTitle());
        dto.setDescription(report.getDescription());
        dto.setStatus(report.getStatus());
        dto.setPriority(report.getPriority());
        dto.setLatitude(report.getLatitude());
        dto.setLongitude(report.getLongitude());
        dto.setAddress(report.getAddress());
        dto.setUpvoteCount(report.getUpvoteCount());
        dto.setResolvedAt(report.getResolvedAt());
        dto.setRejectedReason(report.getRejectedReason());
        dto.setCreatedAt(report.getCreatedAt());
        dto.setUpdatedAt(report.getUpdatedAt());

        dto.setCitizenId(report.getCitizen().getId());
        dto.setCitizenName(report.getCitizen().getFullName());
        dto.setCitizenEmail(report.getCitizen().getEmail());

        dto.setCategoryId(report.getCategory().getId());
        dto.setCategoryName(report.getCategory().getName());
        dto.setCategoryColor(report.getCategory().getColorHex());

        if (report.getAssignedDepartment() != null) {
            dto.setAssignedDepartmentId(report.getAssignedDepartment().getId());
            dto.setAssignedDepartmentName(report.getAssignedDepartment().getName());
        }
        if (report.getAssignedStaff() != null) {
            dto.setAssignedStaffId(report.getAssignedStaff().getId());
            dto.setAssignedStaffName(report.getAssignedStaff().getFullName());
        }

        if (report.getMediaFiles() != null) {
            dto.setMediaFiles(report.getMediaFiles().stream()
                    .map(MediaResponse::from).collect(Collectors.toList()));
        }
        if (report.getComments() != null) {
            dto.setComments(report.getComments().stream()
                    .filter(c -> !c.isInternal())
                    .map(CommentResponse::from).collect(Collectors.toList()));
        }
        if (report.getStatusHistory() != null) {
            dto.setStatusHistory(report.getStatusHistory().stream()
                    .map(StatusHistoryResponse::from).collect(Collectors.toList()));
        }

        return dto;
    }
}
