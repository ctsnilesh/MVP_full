package com.civic.report.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CategoryRequest {

    @NotBlank(message = "Name is required")
    @Size(max = 100)
    private String name;

    private String description;

    @Size(max = 500)
    private String iconUrl;

    @Pattern(regexp = "^#[0-9A-Fa-f]{6}$", message = "Invalid hex color")
    private String colorHex = "#3B82F6";
}
