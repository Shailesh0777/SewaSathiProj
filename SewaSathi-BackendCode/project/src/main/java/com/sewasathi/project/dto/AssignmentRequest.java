package com.sewasathi.project.dto;

import lombok.Data;

@Data
public class AssignmentRequest {
    private Long bookingId;
    private Long technicianId;
    private String status; // e.g., ASSIGNED, COMPLETED, PENDING
}