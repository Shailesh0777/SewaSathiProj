package com.sewasathi.project.model;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;

@Entity
@Table(name = "services")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Sewa {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String     name;
    private String     description;
    private BigDecimal price;
    private String     category;
    private String     imageUrl;
    private Double     rating;
    private Integer    reviewCount;
    private Boolean    active;
}