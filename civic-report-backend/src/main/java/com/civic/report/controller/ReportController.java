package com.civic.report.controller;

import com.civic.report.dto.request.CommentRequest;
import com.civic.report.dto.request.ReportRequest;
import com.civic.report.dto.response.*;
import com.civic.report.entity.User;
import com.civic.report.enums.ReportPriority;
import com.civic.report.enums.ReportStatus;
import com.civic.report.repository.UserRepository;
import com.civic.report.service.ReportService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;
    private final UserRepository userRepository;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<ReportResponse>> submit(
            @RequestPart("report") @Valid ReportRequest request,
            @RequestPart(value = "files", required = false) List<MultipartFile> files,
            @AuthenticationPrincipal UserDetails principal) {
        User user = getUser(principal);
        return ResponseEntity.ok(ApiResponse.success("Report submitted",
                reportService.submitReport(request, user.getId(), files)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ReportResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(reportService.getReportById(id)));
    }

    @GetMapping("/ref/{referenceNo}")
    public ResponseEntity<ApiResponse<ReportResponse>> getByRef(@PathVariable String referenceNo) {
        return ResponseEntity.ok(ApiResponse.success(reportService.getReportByRef(referenceNo)));
    }

    @GetMapping("/mine")
    public ResponseEntity<ApiResponse<Page<ReportSummaryResponse>>> myReports(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @AuthenticationPrincipal UserDetails principal) {
        User user = getUser(principal);
        PageRequest pr = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return ResponseEntity.ok(ApiResponse.success(
                reportService.getCitizenReports(user.getId(), pr)));
    }

    @GetMapping("/map")
    public ResponseEntity<ApiResponse<List<ReportSummaryResponse>>> allForMap() {
        return ResponseEntity.ok(ApiResponse.success(reportService.getAllForMap()));
    }

    @PostMapping("/{id}/upvote")
    public ResponseEntity<ApiResponse<Map<String, Integer>>> upvote(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails principal) {
        User user = getUser(principal);
        int count = reportService.toggleUpvote(id, user.getId());
        return ResponseEntity.ok(ApiResponse.success(Map.of("upvoteCount", count)));
    }

    @PostMapping("/{id}/comments")
    public ResponseEntity<ApiResponse<CommentResponse>> addComment(
            @PathVariable Long id,
            @Valid @RequestBody CommentRequest request,
            @AuthenticationPrincipal UserDetails principal) {
        User user = getUser(principal);
        // Citizens cannot post internal comments
        if (request.isInternal()) {
            request.setInternal(false);
        }
        return ResponseEntity.ok(ApiResponse.success("Comment added",
                reportService.addComment(id, request, user.getId())));
    }

    @GetMapping("/{id}/comments")
    public ResponseEntity<ApiResponse<List<CommentResponse>>> getComments(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(reportService.getPublicComments(id)));
    }

    // ── Admin / Staff endpoints below ───────────────────────────────
    @GetMapping
    public ResponseEntity<ApiResponse<Page<ReportSummaryResponse>>> listAll(
            @RequestParam(required = false) ReportStatus status,
            @RequestParam(required = false) ReportPriority priority,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        PageRequest pr = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return ResponseEntity.ok(ApiResponse.success(
                reportService.getAllReports(status, priority, categoryId, departmentId, search, pr)));
    }

    private User getUser(UserDetails principal) {
        return userRepository.findByEmail(principal.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
}
