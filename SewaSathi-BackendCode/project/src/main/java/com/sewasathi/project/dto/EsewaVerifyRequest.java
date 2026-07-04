package com.sewasathi.project.dto;

import lombok.Data;

@Data
public class EsewaVerifyRequest {
    private Long bookingId;   // booking ID
    private Double amount;    // payment amount
    private String refId;     // eSewa transaction reference ID
}