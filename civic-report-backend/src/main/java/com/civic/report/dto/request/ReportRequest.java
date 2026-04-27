package com.civic.report.dto.request;

import com.civic.report.enums.ReportPriority;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class ReportRequest {

    @NotBlank(message = "Title is required")
    @Size(min = 5, max = 255)
    private String title;

    @Size(max = 5000)
    private String description;

    @NotNull(message = "Category is required")
    private Long categoryId;

    @NotNull(message = "Latitude is required")
    @DecimalMin(value = "-90.0")
    @DecimalMax(value = "90.0")
    private BigDecimal latitude;

    @NotNull(message = "Longitude is required")
    @DecimalMin(value = "-180.0")
    @DecimalMax(value = "180.0")
    private BigDecimal longitude;

    @Size(max = 500)
    private String address;

    private ReportPriority priority = ReportPriority.MEDIUM;
}
