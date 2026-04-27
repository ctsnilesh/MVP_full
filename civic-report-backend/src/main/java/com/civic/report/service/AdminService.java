package com.civic.report.service;

import com.civic.report.dto.request.AssignmentRequest;
import com.civic.report.dto.request.RoutingRuleRequest;
import com.civic.report.dto.response.ReportResponse;
import com.civic.report.dto.response.UserResponse;
import com.civic.report.entity.*;
import com.civic.report.enums.NotificationType;
import com.civic.report.enums.UserRole;
import com.civic.report.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final ReportRepository reportRepository;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final IssueCategoryRepository categoryRepository;
    private final AssignmentRepository assignmentRepository;
    private final RoutingRuleRepository routingRuleRepository;
    private final NotificationService notificationService;

    // ---------------------------------------------------------------
    // Assignment
    // ---------------------------------------------------------------
    @Transactional
    public ReportResponse assignReport(Long reportId, AssignmentRequest request, Long adminId) {
        Report report = reportRepository.findById(reportId)
                .orElseThrow(() -> new RuntimeException("Report not found"));
        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new RuntimeException("Admin not found"));

        Department dept = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new RuntimeException("Department not found"));

        report.setAssignedDepartment(dept);

        if (request.getStaffId() != null) {
            User staff = userRepository.findById(request.getStaffId())
                    .orElseThrow(() -> new RuntimeException("Staff not found"));
            report.setAssignedStaff(staff);

            // Notify staff
            notificationService.send(staff, report,
                    NotificationType.ASSIGNMENT,
                    "New Report Assigned",
                    "Report " + report.getReferenceNo() + " has been assigned to you.");
        }

        reportRepository.save(report);

        // Upsert assignment record
        Assignment assignment = assignmentRepository.findByReportId(reportId)
                .orElse(new Assignment());
        assignment.setReport(report);
        assignment.setDepartment(dept);
        assignment.setStaff(request.getStaffId() != null
                ? userRepository.findById(request.getStaffId()).orElse(null) : null);
        assignment.setAssignedBy(admin);
        assignment.setDueDate(request.getDueDate());
        assignment.setNotes(request.getNotes());
        assignmentRepository.save(assignment);

        return ReportResponse.from(report);
    }

    // ---------------------------------------------------------------
    // Staff management
    // ---------------------------------------------------------------
    @Transactional(readOnly = true)
    public List<UserResponse> getAllStaff() {
        return userRepository.findByRole(UserRole.STAFF)
                .stream().map(UserResponse::from).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<UserResponse> getStaffByDepartment(Long deptId) {
        return userRepository.findByRoleAndDepartmentId(UserRole.STAFF, deptId)
                .stream().map(UserResponse::from).collect(Collectors.toList());
    }

    @Transactional
    public UserResponse createStaff(Long deptId, String fullName, String email,
                                    String password, String phone,
                                    org.springframework.security.crypto.password.PasswordEncoder encoder) {
        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("Email already registered");
        }
        Department dept = departmentRepository.findById(deptId)
                .orElseThrow(() -> new RuntimeException("Department not found"));

        User staff = new User();
        staff.setFullName(fullName);
        staff.setEmail(email.toLowerCase().trim());
        staff.setPhone(phone);
        staff.setPasswordHash(encoder.encode(password));
        staff.setRole(UserRole.STAFF);
        staff.setDepartment(dept);
        staff.setActive(true);

        return UserResponse.from(userRepository.save(staff));
    }

    @Transactional
    public void toggleUserActive(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setActive(!user.isActive());
        userRepository.save(user);
    }

    // ---------------------------------------------------------------
    // Routing rules
    // ---------------------------------------------------------------
    public List<RoutingRule> getAllRules() {
        return routingRuleRepository.findByIsActiveTrueOrderByRuleOrderAsc();
    }

    @Transactional
    public RoutingRule createRule(RoutingRuleRequest request) {
        Department dept = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new RuntimeException("Department not found"));

        RoutingRule rule = new RoutingRule();
        rule.setDepartment(dept);
        rule.setKeyword(request.getKeyword());
        rule.setPriorityLevel(request.getPriorityLevel());
        rule.setRuleOrder(request.getRuleOrder());
        rule.setActive(request.isActive());

        if (request.getCategoryId() != null) {
            rule.setCategory(categoryRepository.findById(request.getCategoryId())
                    .orElseThrow(() -> new RuntimeException("Category not found")));
        }

        return routingRuleRepository.save(rule);
    }

    @Transactional
    public void deleteRule(Long ruleId) {
        routingRuleRepository.deleteById(ruleId);
    }
}
