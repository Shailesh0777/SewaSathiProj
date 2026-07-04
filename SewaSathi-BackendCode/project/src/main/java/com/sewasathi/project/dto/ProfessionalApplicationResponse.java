package com.sewasathi.project.dto;

import lombok.*;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProfessionalApplicationResponse {
    private Long id;
    private Long userId;
    private String fullName;
    private String email;
    private String phone;
    private String serviceTypes;
    private String experience;
    private String address;
    private String panCardImage;
    private String citizenshipImage1;
    private String citizenshipImage2;
    private String status;
    private LocalDateTime submittedDate;
    private LocalDateTime reviewedDate;
    private String rejectionReason;
    private UserDto user;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class UserDto {
        private Long id;
        private String username;
        private String fullName;
        private String email;
        private String phone;
        private String address;
        private String role;
        private String status;
    }
}