package com.sewasathi.project.dto;

import lombok.Data;

@Data
public class TechnicianRegisterRequest {
    private String fullName;
    private String email;
    private String phone;
    private String citizenshipFrontImage;
    private String citizenshipBackImage;
    private String panImage;
    private String address;
    private String serviceTypes;
    private String experience;
    private String password;
}
