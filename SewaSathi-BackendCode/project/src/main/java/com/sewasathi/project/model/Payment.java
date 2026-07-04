package com.sewasathi.project.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "payments")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Payment {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Double amount;
    private String paymentMethod;  // COD, ESEWA, KHALTI, FONEPAY
    private String paymentRefId;
    private String status;         // PENDING, SUCCESS, FAILED, REFUNDED

    @OneToOne
    @JoinColumn(name = "booking_id")
    private Booking booking;
}