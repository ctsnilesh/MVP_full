package com.civic.report.dto.response;

import com.civic.report.entity.Comment;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class CommentResponse {

    private Long id;
    private Long userId;
    private String userFullName;
    private String userRole;
    private String body;
    private boolean internal;
    private LocalDateTime createdAt;

    public static CommentResponse from(Comment comment) {
        CommentResponse dto = new CommentResponse();
        dto.setId(comment.getId());
        dto.setUserId(comment.getUser().getId());
        dto.setUserFullName(comment.getUser().getFullName());
        dto.setUserRole(comment.getUser().getRole().name());
        dto.setBody(comment.getBody());
        dto.setInternal(comment.isInternal());
        dto.setCreatedAt(comment.getCreatedAt());
        return dto;
    }
}
