package com.civic.report.controller;

import com.civic.report.dto.request.AssignmentRequest;
import com.civic.report.dto.request.CommentRequest;
import com.civic.report.dto.request.RoutingRuleRequest;
import com.civic.report.dto.request.StatusUpdateRequest;
import com.civic.report.dto.response.ApiResponse;
import com.civic.report.dto.response.CommentResponse;
import com.civic.report.dto.response.ReportResponse;
import com.civic.report.dto.response.UserResponse;
import com.civic.report.entity.RoutingRule;
import com.civic.report.entity.User;
import com.civic.report.repository.UserRepository;
import com.civic.report.service.AdminService;
import com.civic.report.service.ReportService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN','STAFF')")
public class AdminController {

    private final AdminService adminService;
    private final ReportService reportService;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    // ── Status update ────────────────────────────────────────────────
    @PutMapping("/reports/{id}/status")
    public ResponseEntity<ApiResponse<ReportResponse>> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody StatusUpdateRequest request,
            @AuthenticationPrincipal UserDetails principal) {
        User staff = getUser(principal);
        return ResponseEntity.ok(ApiResponse.success("Status updated",
                reportService.updateStatus(id, request, staff.getId())));
    }

    // ── Assignment ───────────────────────────────────────────────────
    @PutMapping("/reports/{id}/assign")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ReportResponse>> assign(
            @PathVariable Long id,
            @Valid @RequestBody AssignmentRequest request,
            @AuthenticationPrincipal UserDetails principal) {
        User admin = getUser(principal);
        return ResponseEntity.ok(ApiResponse.success("Report assigned",
                adminService.assignReport(id, request, admin.getId())));
    }

    // ── Internal comment ─────────────────────────────────────────────
    @PostMapping("/reports/{id}/comments")
    public ResponseEntity<ApiResponse<CommentResponse>> internalComment(
            @PathVariable Long id,
            @Valid @RequestBody CommentRequest request,
            @AuthenticationPrincipal UserDetails principal) {
        User staff = getUser(principal);
        return ResponseEntity.ok(ApiResponse.success("Comment added",
                reportService.addComment(id, request, staff.getId())));
    }

    // ── Staff management ─────────────────────────────────────────────
    @Transactional(readOnly = true)
    @GetMapping("/staff")
    public ResponseEntity<ApiResponse<List<UserResponse>>> getAllStaff() {
        return ResponseEntity.ok(ApiResponse.success(adminService.getAllStaff()));
    }

    @Transactional(readOnly = true)
    @GetMapping("/staff/department/{deptId}")
    public ResponseEntity<ApiResponse<List<UserResponse>>> getStaffByDept(@PathVariable Long deptId) {
        return ResponseEntity.ok(ApiResponse.success(adminService.getStaffByDepartment(deptId)));
    }

    @PostMapping("/staff")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<UserResponse>> createStaff(
            @RequestBody Map<String, Object> body) {
        if (body.get("departmentId") == null) throw new IllegalArgumentException("departmentId is required");
        if (body.get("fullName")     == null) throw new IllegalArgumentException("fullName is required");
        if (body.get("email")        == null) throw new IllegalArgumentException("email is required");
        if (body.get("password")     == null) throw new IllegalArgumentException("password is required");

        Long deptId = ((Number) body.get("departmentId")).longValue();
        Object phoneVal = body.get("phone");
        String phone = (phoneVal != null) ? phoneVal.toString().trim() : "";
        UserResponse staff = adminService.createStaff(
                deptId,
                body.get("fullName").toString().trim(),
                body.get("email").toString().trim().toLowerCase(),
                body.get("password").toString(),
                phone,
                passwordEncoder
        );
        return ResponseEntity.ok(ApiResponse.success("Staff created", staff));
    }

    @PutMapping("/users/{userId}/toggle-active")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> toggleUserActive(@PathVariable Long userId) {
        adminService.toggleUserActive(userId);
        return ResponseEntity.ok(ApiResponse.success("User status toggled", null));
    }

    // ── Routing rules ────────────────────────────────────────────────
    @GetMapping("/routing-rules")
    public ResponseEntity<ApiResponse<List<RoutingRule>>> getRules() {
        return ResponseEntity.ok(ApiResponse.success(adminService.getAllRules()));
    }

    @PostMapping("/routing-rules")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<RoutingRule>> createRule(
            @Valid @RequestBody RoutingRuleRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Rule created",
                adminService.createRule(request)));
    }

    @DeleteMapping("/routing-rules/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteRule(@PathVariable Long id) {
        adminService.deleteRule(id);
        return ResponseEntity.ok(ApiResponse.success("Rule deleted", null));
    }

    private User getUser(UserDetails principal) {
        return userRepository.findByEmail(principal.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
}
