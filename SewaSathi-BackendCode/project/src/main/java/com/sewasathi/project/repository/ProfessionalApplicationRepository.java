package com.sewasathi.project.repository;

import com.sewasathi.project.model.ApplicationStatus;
import com.sewasathi.project.model.ProfessionalApplication;
import com.sewasathi.project.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProfessionalApplicationRepository extends JpaRepository<ProfessionalApplication, Long> {
    List<ProfessionalApplication> findByStatus(ApplicationStatus status);
    List<ProfessionalApplication> findByStatusOrderBySubmittedDateDesc(ApplicationStatus status);
    List<ProfessionalApplication> findAllByOrderBySubmittedDateDesc();
    Optional<ProfessionalApplication> findByUser(User user);
    boolean existsByUserAndStatus(User user, ApplicationStatus status);
}