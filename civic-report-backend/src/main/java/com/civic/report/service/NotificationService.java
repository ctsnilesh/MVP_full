package com.civic.report.service;

import com.civic.report.dto.response.NotificationResponse;
import com.civic.report.entity.Notification;
import com.civic.report.entity.Report;
import com.civic.report.entity.User;
import com.civic.report.enums.NotificationType;
import com.civic.report.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final SimpMessagingTemplate messagingTemplate;

    @Async
    public void send(User user, Report report, NotificationType type, String title, String message) {
        Notification notif = new Notification();
        notif.setUser(user);
        notif.setReport(report);
        notif.setType(type);
        notif.setTitle(title);
        notif.setMessage(message);
        notif = notificationRepository.save(notif);

        // Push via WebSocket to the specific user's topic
        try {
            messagingTemplate.convertAndSendToUser(
                    user.getEmail(),
                    "/queue/notifications",
                    NotificationResponse.from(notif)
            );
        } catch (Exception e) {
            log.warn("WebSocket push failed for user {}: {}", user.getEmail(), e.getMessage());
        }
    }

    public Page<NotificationResponse> getUserNotifications(Long userId, Pageable pageable) {
        return notificationRepository.findByUserIdOrderBySentAtDesc(userId, pageable)
                .map(NotificationResponse::from);
    }

    public long getUnreadCount(Long userId) {
        return notificationRepository.countByUserIdAndIsReadFalse(userId);
    }

    @Transactional
    public void markAsRead(Long notifId, Long userId) {
        notificationRepository.findById(notifId).ifPresent(n -> {
            if (n.getUser().getId().equals(userId)) {
                n.setRead(true);
                n.setReadAt(LocalDateTime.now());
                notificationRepository.save(n);
            }
        });
    }

    @Transactional
    public void markAllRead(Long userId) {
        notificationRepository.markAllReadForUser(userId);
    }
}
