package com.sewasathi.project.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
public class RateForService {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String serviceName;

    private Double rate;

    @ManyToOne
    @JoinColumn(name = "technician_id")
    private Technician technician;
}