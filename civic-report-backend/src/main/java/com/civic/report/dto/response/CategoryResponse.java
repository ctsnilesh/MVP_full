package com.civic.report.dto.response;

import com.civic.report.entity.IssueCategory;
import lombok.Data;

@Data
public class CategoryResponse {

    private Long id;
    private String name;
    private String description;
    private String iconUrl;
    private String colorHex;
    private boolean active;

    public static CategoryResponse from(IssueCategory cat) {
        CategoryResponse dto = new CategoryResponse();
        dto.setId(cat.getId());
        dto.setName(cat.getName());
        dto.setDescription(cat.getDescription());
        dto.setIconUrl(cat.getIconUrl());
        dto.setColorHex(cat.getColorHex());
        dto.setActive(cat.isActive());
        return dto;
    }
}
