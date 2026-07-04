package com.sewasathi.project.repository;

import com.sewasathi.project.model.RateForService;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RateForServiceRepository extends JpaRepository<RateForService, Long> {

    List<RateForService> findByTechnicianId(Long technicianId);
}
