package com.civic.report.dto.response;

import com.civic.report.entity.Notification;
import com.civic.report.enums.NotificationType;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class NotificationResponse {

    private Long id;
    private NotificationType type;
    private String title;
    private String message;
    private boolean read;
    private Long reportId;
    private String referenceNo;
    private LocalDateTime sentAt;
    private LocalDateTime readAt;

    public static NotificationResponse from(Notification notif) {
        NotificationResponse dto = new NotificationResponse();
        dto.setId(notif.getId());
        dto.setType(notif.getType());
        dto.setTitle(notif.getTitle());
        dto.setMessage(notif.getMessage());
        dto.setRead(notif.isRead());
        dto.setSentAt(notif.getSentAt());
        dto.setReadAt(notif.getReadAt());
        if (notif.getReport() != null) {
            dto.setReportId(notif.getReport().getId());
            dto.setReferenceNo(notif.getReport().getReferenceNo());
        }
        return dto;
    }
}
