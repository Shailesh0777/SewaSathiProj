package com.sewasathi.project.dto;

import lombok.Data;

@Data
public class CreatePaymentRequest {
    private Long bookingId;
    private Double amount;
    private String paymentType; // ESEWA or KHALTI
    private String paymentRefId; // Transaction reference
}