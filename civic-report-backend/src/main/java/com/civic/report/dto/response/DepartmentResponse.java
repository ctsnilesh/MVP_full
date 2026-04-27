package com.civic.report.dto.response;

import com.civic.report.entity.Department;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class DepartmentResponse {

    private Long id;
    private String name;
    private String description;
    private String email;
    private String phone;
    private String headName;
    private boolean active;
    private LocalDateTime createdAt;

    public static DepartmentResponse from(Department dept) {
        DepartmentResponse dto = new DepartmentResponse();
        dto.setId(dept.getId());
        dto.setName(dept.getName());
        dto.setDescription(dept.getDescription());
        dto.setEmail(dept.getEmail());
        dto.setPhone(dept.getPhone());
        dto.setHeadName(dept.getHeadName());
        dto.setActive(dept.isActive());
        dto.setCreatedAt(dept.getCreatedAt());
        return dto;
    }
}
