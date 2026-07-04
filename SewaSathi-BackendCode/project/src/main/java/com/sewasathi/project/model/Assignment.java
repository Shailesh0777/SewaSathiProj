package com.sewasathi.project.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "assignments")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Assignment {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne @JoinColumn(name = "booking_id", nullable = false)
    private Booking booking;

    @ManyToOne @JoinColumn(name = "technician_id", nullable = false)
    private Technician technician;

    private String status;  // ASSIGNED, IN_PROGRESS, COMPLETED, CANCELLED
    private String notes;
}