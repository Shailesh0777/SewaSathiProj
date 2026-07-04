package com.sewasathi.project.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "technicians")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Technician {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String email;
    private String phone;
    private String address;
    private String serviceTypes;
    private String experience;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String citizenshipImage; // Front side

    @Lob
    @Column(name = "citizenship_back", columnDefinition = "LONGTEXT")
    private String citizenshipBack;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String panImage;

    @Enumerated(EnumType.STRING)
    @Column(columnDefinition = "VARCHAR(255) DEFAULT 'ACTIVE'")
    @Builder.Default
    private UserStatus status = UserStatus.ACTIVE;

    @OneToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
}
