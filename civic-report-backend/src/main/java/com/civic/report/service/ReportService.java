package com.civic.report.service;

import com.civic.report.dto.request.CommentRequest;
import com.civic.report.dto.request.ReportRequest;
import com.civic.report.dto.request.StatusUpdateRequest;
import com.civic.report.dto.response.CommentResponse;
import com.civic.report.dto.response.ReportResponse;
import com.civic.report.dto.response.ReportSummaryResponse;
import com.civic.report.entity.*;
import com.civic.report.enums.MediaFileType;
import com.civic.report.enums.NotificationType;
import com.civic.report.enums.ReportPriority;
import com.civic.report.enums.ReportStatus;
import com.civic.report.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.time.Year;
import java.util.List;
import java.util.concurrent.atomic.AtomicLong;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ReportService {

    private final ReportRepository reportRepository;
    private final UserRepository userRepository;
    private final IssueCategoryRepository categoryRepository;
    private final ReportMediaRepository mediaRepository;
    private final ReportStatusHistoryRepository historyRepository;
    private final CommentRepository commentRepository;
    private final ReportUpvoteRepository upvoteRepository;
    private final AssignmentRepository assignmentRepository;
    private final NotificationService notificationService;
    private final RoutingService routingService;
    private final FileStorageService fileStorageService;

    private final AtomicLong referenceCounter = new AtomicLong(System.currentTimeMillis() % 100000);

    // ---------------------------------------------------------------
    // Submit report
    // ---------------------------------------------------------------
    @Transactional
    public ReportResponse submitReport(ReportRequest request, Long citizenId,
                                       List<MultipartFile> files) {
        User citizen = userRepository.findById(citizenId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        IssueCategory category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));

        Report report = new Report();
        report.setReferenceNo(generateReferenceNo());
        report.setCitizen(citizen);
        report.setCategory(category);
        report.setTitle(request.getTitle());
        report.setDescription(request.getDescription());
        report.setLatitude(request.getLatitude());
        report.setLongitude(request.getLongitude());
        report.setAddress(request.getAddress());
        report.setPriority(request.getPriority() != null ? request.getPriority() : ReportPriority.MEDIUM);
        report.setStatus(ReportStatus.SUBMITTED);

        report = reportRepository.save(report);

        // Auto-route to department
        Report finalReport = report;
        routingService.resolveRoutingDepartment(report).ifPresent(dept -> {

            finalReport.setAssignedDepartment(dept);
            reportRepository.save(finalReport);
            // Create assignment record
            Assignment assignment = new Assignment();
            assignment.setReport(finalReport);
            assignment.setDepartment(dept);
            assignment.setAssignedBy(citizen);
            assignmentRepository.save(assignment);
        });

        // Store media files
        if (files != null) {
            for (MultipartFile file : files) {
                if (!file.isEmpty()) {
                    String url = fileStorageService.store(file);
                    ReportMedia media = new ReportMedia();
                    media.setReport(report);
                    media.setFileUrl(url);
                    media.setFileName(file.getOriginalFilename());
                    media.setFileSize(file.getSize());
                    media.setFileType(fileStorageService.isAudio(file) ? MediaFileType.AUDIO : MediaFileType.IMAGE);
                    mediaRepository.save(media);
                }
            }
        }

        // Record initial status history
        addStatusHistory(report, null, ReportStatus.SUBMITTED, "Report submitted", citizen);

        // Notify citizen
        notificationService.send(citizen, report,
                NotificationType.REPORT_SUBMITTED,
                "Report Submitted",
                "Your report " + report.getReferenceNo() + " has been received. We'll keep you updated.");

        log.info("New report {} submitted by citizen {}", report.getReferenceNo(), citizen.getEmail());

        return ReportResponse.from(reloadReport(report.getId()));
    }

    // ---------------------------------------------------------------
    // Get single report
    // ---------------------------------------------------------------
    @Transactional(readOnly = true)
    public ReportResponse getReportById(Long id) {
        return ReportResponse.from(reloadReport(id));
    }

    @Transactional(readOnly = true)
    public ReportResponse getReportByRef(String referenceNo) {
        Report report = reportRepository.findByReferenceNo(referenceNo)
                .orElseThrow(() -> new RuntimeException("Report not found: " + referenceNo));
        return ReportResponse.from(reloadReport(report.getId()));
    }

    // ---------------------------------------------------------------
    // Paginated lists
    // ---------------------------------------------------------------
    @Transactional(readOnly = true)
    public Page<ReportSummaryResponse> getCitizenReports(Long citizenId, Pageable pageable) {
        return reportRepository.findByCitizenId(citizenId, pageable)
                .map(ReportSummaryResponse::from);
    }

    @Transactional(readOnly = true)
    public Page<ReportSummaryResponse> getAllReports(ReportStatus status,
                                                     ReportPriority priority,
                                                     Long categoryId,
                                                     Long departmentId,
                                                     String search,
                                                     Pageable pageable) {
        return reportRepository.findAll(
                ReportSpecification.withFilters(status, priority, categoryId, departmentId, search),
                pageable
        ).map(ReportSummaryResponse::from);
    }

    @Transactional(readOnly = true)
    public List<ReportSummaryResponse> getAllForMap() {
        return reportRepository.findAll().stream()
                .map(ReportSummaryResponse::from)
                .collect(Collectors.toList());
    }

    // ---------------------------------------------------------------
    // Status update
    // ---------------------------------------------------------------
    @Transactional
    public ReportResponse updateStatus(Long reportId, StatusUpdateRequest request, Long staffId) {
        Report report = reloadReport(reportId);
        User staff = userRepository.findById(staffId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        ReportStatus old = report.getStatus();
        report.setStatus(request.getStatus());

        if (request.getStatus() == ReportStatus.RESOLVED) {
            report.setResolvedAt(LocalDateTime.now());
        }
        if (request.getStatus() == ReportStatus.REJECTED && request.getNote() != null) {
            report.setRejectedReason(request.getNote());
        }

        reportRepository.save(report);
        addStatusHistory(report, old, request.getStatus(), request.getNote(), staff);

        // Notify citizen
        NotificationType notifType = mapStatusToNotifType(request.getStatus());
        notificationService.send(report.getCitizen(), report, notifType,
                "Report Update: " + report.getReferenceNo(),
                "Your report status is now: " + request.getStatus().name());

        return ReportResponse.from(reloadReport(reportId));
    }

    // ---------------------------------------------------------------
    // Upvote
    // ---------------------------------------------------------------
    @Transactional
    public int toggleUpvote(Long reportId, Long userId) {
        if (upvoteRepository.existsByReportIdAndUserId(reportId, userId)) {
            upvoteRepository.findByReportIdAndUserId(reportId, userId)
                    .ifPresent(upvoteRepository::delete);
        } else {
            Report report = reportRepository.findById(reportId)
                    .orElseThrow(() -> new RuntimeException("Report not found"));
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new RuntimeException("User not found"));
            ReportUpvote upvote = new ReportUpvote();
            upvote.setReport(report);
            upvote.setUser(user);
            upvoteRepository.save(upvote);
        }
        long count = upvoteRepository.countByReportId(reportId);
        reportRepository.findById(reportId).ifPresent(r -> {
            r.setUpvoteCount((int) count);
            reportRepository.save(r);
        });
        return (int) count;
    }

    // ---------------------------------------------------------------
    // Comments
    // ---------------------------------------------------------------
    @Transactional
    public CommentResponse addComment(Long reportId, CommentRequest request, Long userId) {
        Report report = reportRepository.findById(reportId)
                .orElseThrow(() -> new RuntimeException("Report not found"));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Comment comment = new Comment();
        comment.setReport(report);
        comment.setUser(user);
        comment.setBody(request.getBody());
        comment.setInternal(request.isInternal());
        comment = commentRepository.save(comment);

        // Notify citizen if staff posted public comment
        if (!request.isInternal() && !user.getId().equals(report.getCitizen().getId())) {
            notificationService.send(report.getCitizen(), report,
                    NotificationType.NEW_COMMENT,
                    "New comment on " + report.getReferenceNo(),
                    user.getFullName() + " added a comment to your report.");
        }

        return CommentResponse.from(comment);
    }

    @Transactional(readOnly = true)
    public List<CommentResponse> getPublicComments(Long reportId) {
        return commentRepository.findByReportIdAndIsInternalFalseOrderByCreatedAtAsc(reportId)
                .stream().map(CommentResponse::from).collect(Collectors.toList());
    }

    // ---------------------------------------------------------------
    // Helpers
    // ---------------------------------------------------------------
    private String generateReferenceNo() {
        int year = Year.now().getValue();
        long seq = referenceCounter.incrementAndGet();
        return String.format("CR-%d-%05d", year, seq % 100000);
    }

    private Report reloadReport(Long id) {
        return reportRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Report not found: " + id));
    }

    private void addStatusHistory(Report report, ReportStatus old,
                                   ReportStatus newStatus, String note, User changedBy) {
        ReportStatusHistory history = new ReportStatusHistory();
        history.setReport(report);
        history.setChangedBy(changedBy);
        history.setOldStatus(old);
        history.setNewStatus(newStatus);
        history.setNote(note);
        historyRepository.save(history);
    }

    private NotificationType mapStatusToNotifType(ReportStatus status) {
        return switch (status) {
            case ACKNOWLEDGED -> NotificationType.REPORT_ACKNOWLEDGED;
            case IN_PROGRESS   -> NotificationType.REPORT_IN_PROGRESS;
            case RESOLVED      -> NotificationType.REPORT_RESOLVED;
            case REJECTED      -> NotificationType.REPORT_REJECTED;
            default            -> NotificationType.REPORT_SUBMITTED;
        };
    }
}
