package com.civic.report.config;

import com.civic.report.entity.*;
import com.civic.report.enums.ReportPriority;
import com.civic.report.enums.ReportStatus;
import com.civic.report.enums.UserRole;
import com.civic.report.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final DepartmentRepository          departmentRepository;
    private final IssueCategoryRepository       categoryRepository;
    private final RoutingRuleRepository         routingRuleRepository;
    private final UserRepository                userRepository;
    private final ReportRepository              reportRepository;
    private final ReportStatusHistoryRepository historyRepository;
    private final PasswordEncoder               passwordEncoder;

    @Override
    public void run(String... args) {

        // ── Block 1: Reference data ───────────────────────────────────
        if (departmentRepository.count() == 0) {
            log.info("Seeding departments, categories, routing rules...");

            Department sanitation  = saveDept("Sanitation",   "Waste management and cleanliness",       "sanitation@city.gov");
            Department publicWorks = saveDept("Public Works", "Roads, bridges, and infrastructure",      "publicworks@city.gov");
            Department water       = saveDept("Water Supply", "Water leaks, pipe breaks, supply issues", "water@city.gov");
            Department electricity = saveDept("Electricity",  "Street lights, power, electrical faults", "electricity@city.gov");
            Department parks       = saveDept("Parks & Rec",  "Parks, green spaces, public amenities",   "parks@city.gov");
            Department traffic     = saveDept("Traffic",      "Traffic signals, road markings, signs",   "traffic@city.gov");

            IssueCategory pothole   = saveCat("Pothole",         "Road surface damage",         "#EF4444");
            IssueCategory garbage   = saveCat("Garbage",         "Overflowing bins, littering", "#F97316");
            IssueCategory light     = saveCat("Street Light",    "Broken or missing lights",    "#EAB308");
            IssueCategory waterLeak = saveCat("Water Leak",      "Pipe bursts, flooding",       "#3B82F6");
            IssueCategory graffiti  = saveCat("Graffiti",        "Vandalism and graffiti",      "#8B5CF6");
            IssueCategory tree      = saveCat("Fallen Tree",     "Blocked roads or hazards",    "#22C55E");
            IssueCategory dumping   = saveCat("Illegal Dumping", "Unauthorized waste disposal", "#EC4899");
            IssueCategory signal    = saveCat("Traffic Signal",  "Faulty or missing signals",   "#F59E0B");

            saveRule(pothole,   publicWorks, 1);
            saveRule(garbage,   sanitation,  2);
            saveRule(light,     electricity, 3);
            saveRule(waterLeak, water,       4);
            saveRule(graffiti,  sanitation,  5);
            saveRule(tree,      parks,       6);
            saveRule(dumping,   sanitation,  7);
            saveRule(signal,    traffic,     8);

            log.info("Reference data seeded.");
        }

        // ── Block 2: Demo user accounts (always ensure they exist) ────
        createUserIfMissing("System Admin", "admin@city.gov",   "Admin@1234", UserRole.ADMIN,   null);
        createUserIfMissing("Alex Kumar",   "staff@city.gov",   "Staff@1234", UserRole.STAFF,   "Public Works");
        createUserIfMissing("Demo Citizen", "citizen@demo.com", "Demo@1234",  UserRole.CITIZEN, null);

        // ── Block 3: Demo reports ─────────────────────────────────────
        if (reportRepository.count() == 0) {
            log.info("Seeding demo reports...");

            User citizen    = userRepository.findByEmail("citizen@demo.com").orElseThrow();
            Department pw   = departmentRepository.findByName("Public Works").orElseThrow();
            Department san  = departmentRepository.findByName("Sanitation").orElseThrow();
            Department elec = departmentRepository.findByName("Electricity").orElseThrow();
            Department wat  = departmentRepository.findByName("Water Supply").orElseThrow();
            Department traf = departmentRepository.findByName("Traffic").orElseThrow();

            IssueCategory pothole   = categoryRepository.findByName("Pothole").orElseThrow();
            IssueCategory garbage   = categoryRepository.findByName("Garbage").orElseThrow();
            IssueCategory light     = categoryRepository.findByName("Street Light").orElseThrow();
            IssueCategory waterLeak = categoryRepository.findByName("Water Leak").orElseThrow();
            IssueCategory signal    = categoryRepository.findByName("Traffic Signal").orElseThrow();
            IssueCategory graffiti  = categoryRepository.findByName("Graffiti").orElseThrow();

            seedReport("CR-2025-00001", "Large pothole on MG Road near City Mall",
                "Deep pothole ~40cm wide causing vehicle damage and traffic delays.",
                pothole, pw, citizen,
                "12.97194", "77.59369", "MG Road, Bangalore - 560001",
                ReportStatus.IN_PROGRESS, ReportPriority.HIGH, 5,
                LocalDateTime.now().minusDays(3));

            seedReport("CR-2025-00002", "Overflowing garbage bins at Koramangala market",
                "Multiple bins overflowing since 3 days. Foul smell affecting nearby residents.",
                garbage, san, citizen,
                "12.93428", "77.61475", "Koramangala Market, Bangalore - 560034",
                ReportStatus.SUBMITTED, ReportPriority.MEDIUM, 12,
                LocalDateTime.now().minusDays(1));

            seedReport("CR-2025-00003", "Street light not working on Brigade Road",
                "4 consecutive street lights out since last week. Safety hazard at night.",
                light, elec, citizen,
                "12.97559", "77.60598", "Brigade Road, Bangalore - 560025",
                ReportStatus.ACKNOWLEDGED, ReportPriority.MEDIUM, 3,
                LocalDateTime.now().minusDays(5));

            seedReport("CR-2025-00004", "Water pipe burst on 100 Feet Road",
                "Major pipe burst causing road flooding and water wastage.",
                waterLeak, wat, citizen,
                "12.96000", "77.64500", "100 Feet Road, Indiranagar, Bangalore",
                ReportStatus.RESOLVED, ReportPriority.CRITICAL, 28,
                LocalDateTime.now().minusDays(10));

            seedReport("CR-2025-00005", "Traffic signal malfunction at Silk Board junction",
                "Signal stuck on red causing massive gridlock at peak hours.",
                signal, traf, citizen,
                "12.91713", "77.62280", "Silk Board Junction, Bangalore",
                ReportStatus.SUBMITTED, ReportPriority.CRITICAL, 41,
                LocalDateTime.now().minusHours(6));

            seedReport("CR-2025-00006", "Graffiti on heritage building wall",
                "Vandals have painted over the historic facade on Church Street.",
                graffiti, san, citizen,
                "12.97300", "77.60800", "Church Street, Bangalore - 560001",
                ReportStatus.REJECTED, ReportPriority.LOW, 2,
                LocalDateTime.now().minusDays(7));

            seedReport("CR-2025-00007", "Road cave-in near Ulsoor Lake",
                "Significant sinkhole forming on the road. Dangerous for pedestrians.",
                pothole, pw, citizen,
                "12.97850", "77.62100", "Ulsoor Lake Road, Bangalore",
                ReportStatus.IN_PROGRESS, ReportPriority.CRITICAL, 9,
                LocalDateTime.now().minusDays(2));

            seedReport("CR-2025-00008", "Garbage dumping near residential park",
                "Unauthorized garbage pile growing near the children's play area.",
                garbage, san, citizen,
                "12.95200", "77.58300", "Jayanagar 4th Block, Bangalore",
                ReportStatus.ACKNOWLEDGED, ReportPriority.HIGH, 7,
                LocalDateTime.now().minusDays(4));

            log.info("8 demo reports seeded.");
        }
    }

    // ── helpers ───────────────────────────────────────────────────────

    private void createUserIfMissing(String fullName, String email, String password,
                                      UserRole role, String departmentName) {
        if (userRepository.existsByEmail(email)) return;
        User u = new User();
        u.setFullName(fullName);
        u.setEmail(email);
        u.setPasswordHash(passwordEncoder.encode(password));
        u.setRole(role);
        u.setActive(true);
        u.setEmailVerified(true);
        if (departmentName != null) {
            departmentRepository.findByName(departmentName).ifPresent(u::setDepartment);
        }
        userRepository.save(u);
        log.info("Demo user created: {} / {}", email, password);
    }

    private void seedReport(String refNo, String title, String description,
                             IssueCategory category, Department dept, User citizen,
                             String lat, String lon, String address,
                             ReportStatus status, ReportPriority priority, int upvotes,
                             LocalDateTime createdAt) {
        Report r = new Report();
        r.setReferenceNo(refNo);
        r.setTitle(title);
        r.setDescription(description);
        r.setCategory(category);
        r.setAssignedDepartment(dept);
        r.setCitizen(citizen);
        r.setLatitude(new BigDecimal(lat));
        r.setLongitude(new BigDecimal(lon));
        r.setAddress(address);
        r.setStatus(status);
        r.setPriority(priority);
        r.setUpvoteCount(upvotes);
        if (status == ReportStatus.RESOLVED) {
            r.setResolvedAt(createdAt.plusDays(2));
        }
        if (status == ReportStatus.REJECTED) {
            r.setRejectedReason("Issue outside municipal jurisdiction.");
        }
        r = reportRepository.save(r);

        ReportStatusHistory h = new ReportStatusHistory();
        h.setReport(r);
        h.setChangedBy(citizen);
        h.setOldStatus(null);
        h.setNewStatus(ReportStatus.SUBMITTED);
        h.setNote("Report submitted");
        historyRepository.save(h);
    }

    private Department saveDept(String name, String desc, String email) {
        Department d = new Department();
        d.setName(name); d.setDescription(desc); d.setEmail(email); d.setActive(true);
        return departmentRepository.save(d);
    }

    private IssueCategory saveCat(String name, String desc, String color) {
        IssueCategory c = new IssueCategory();
        c.setName(name); c.setDescription(desc); c.setColorHex(color); c.setActive(true);
        return categoryRepository.save(c);
    }

    private void saveRule(IssueCategory category, Department dept, int order) {
        RoutingRule rule = new RoutingRule();
        rule.setCategory(category); rule.setDepartment(dept);
        rule.setRuleOrder(order); rule.setActive(true);
        routingRuleRepository.save(rule);
    }
}
