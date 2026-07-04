package com.sewasathi.project.dto;

import lombok.Data;

@Data
public class TechnicianRequest {
    private String fullName;          // Technician name
    private String phone;
    private String citizenshipFrontImage;
    private String citizenshipBackImage;// Path or URL of citizenship image
    private String panImage;          // Path or URL of PAN image
    private String status;            // "NOT_ACTIVE" or "ACTIVE"
}