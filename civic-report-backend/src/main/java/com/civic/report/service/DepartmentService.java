package com.civic.report.service;

import com.civic.report.dto.request.DepartmentRequest;
import com.civic.report.dto.response.DepartmentResponse;
import com.civic.report.entity.Department;
import com.civic.report.repository.DepartmentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DepartmentService {

    private final DepartmentRepository departmentRepository;

    public List<DepartmentResponse> getAllActive() {
        return departmentRepository.findByIsActiveTrue()
                .stream().map(DepartmentResponse::from).collect(Collectors.toList());
    }

    public List<DepartmentResponse> getAll() {
        return departmentRepository.findAll()
                .stream().map(DepartmentResponse::from).collect(Collectors.toList());
    }

    public DepartmentResponse getById(Long id) {
        return departmentRepository.findById(id)
                .map(DepartmentResponse::from)
                .orElseThrow(() -> new RuntimeException("Department not found: " + id));
    }

    @Transactional
    public DepartmentResponse create(DepartmentRequest request) {
        if (departmentRepository.existsByName(request.getName())) {
            throw new IllegalArgumentException("Department name already exists");
        }
        Department dept = new Department();
        mapRequest(dept, request);
        return DepartmentResponse.from(departmentRepository.save(dept));
    }

    @Transactional
    public DepartmentResponse update(Long id, DepartmentRequest request) {
        Department dept = departmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Department not found: " + id));
        mapRequest(dept, request);
        return DepartmentResponse.from(departmentRepository.save(dept));
    }

    @Transactional
    public void toggleActive(Long id) {
        Department dept = departmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Department not found: " + id));
        dept.setActive(!dept.isActive());
        departmentRepository.save(dept);
    }

    private void mapRequest(Department dept, DepartmentRequest req) {
        dept.setName(req.getName());
        dept.setDescription(req.getDescription());
        dept.setEmail(req.getEmail());
        dept.setPhone(req.getPhone());
        dept.setHeadName(req.getHeadName());
    }
}
