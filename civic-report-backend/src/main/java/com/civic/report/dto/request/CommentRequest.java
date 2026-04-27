package com.civic.report.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CommentRequest {

    @NotBlank(message = "Comment body is required")
    @Size(max = 5000)
    private String body;

    private boolean internal = false;
}
