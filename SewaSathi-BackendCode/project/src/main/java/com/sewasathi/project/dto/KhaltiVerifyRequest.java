package com.sewasathi.project.dto;

import lombok.Data;

@Data
public class KhaltiVerifyRequest {
    private Long bookingId;   // booking ID
    private Double amount;    // payment amount in paisa from Khalti
    private String token;     // Khalti transaction token
}