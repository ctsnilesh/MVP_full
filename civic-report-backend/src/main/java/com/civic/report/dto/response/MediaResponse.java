package com.civic.report.dto.response;

import com.civic.report.entity.ReportMedia;
import com.civic.report.enums.MediaFileType;
import lombok.Data;

@Data
public class MediaResponse {

    private Long id;
    private String fileUrl;
    private MediaFileType fileType;
    private String fileName;
    private Long fileSize;

    public static MediaResponse from(ReportMedia media) {
        MediaResponse dto = new MediaResponse();
        dto.setId(media.getId());
        dto.setFileUrl(media.getFileUrl());
        dto.setFileType(media.getFileType());
        dto.setFileName(media.getFileName());
        dto.setFileSize(media.getFileSize());
        return dto;
    }
}
