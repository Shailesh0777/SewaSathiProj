package com.sewasathi.project.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "professional_applications")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProfessionalApplication {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    private String fullName;
    private String email;
    private String phone;

    @Lob @Column(columnDefinition = "LONGTEXT")
    private String serviceTypes;

    private String experience;
    private String address;

    @Lob @Column(columnDefinition = "LONGTEXT")
    private String panCardImage;

    @Lob @Column(columnDefinition = "LONGTEXT")
    private String citizenshipImage1;

    @Lob @Column(columnDefinition = "LONGTEXT")
    private String citizenshipImage2;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private ApplicationStatus status = ApplicationStatus.PENDING;

    private LocalDateTime submittedDate;
    private LocalDateTime reviewedDate;
    private String rejectionReason;

    @PrePersist
    protected void onCreate() { submittedDate = LocalDateTime.now(); }
}