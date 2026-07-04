package com.sewasathi.project.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProfessionalApplicationRequest {
    private String fullName;
    private String email;
    private String phone;
    private String serviceTypes;      // comma-separated
    private String experience;
    private String address;
    private String panCardImage;      // base64
    private String citizenshipImage1; // base64
    private String citizenshipImage2; // base64
}