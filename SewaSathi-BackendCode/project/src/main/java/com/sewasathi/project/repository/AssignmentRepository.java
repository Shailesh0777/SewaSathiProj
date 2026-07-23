//package com.sewasathi.project.repository;
//import com.sewasathi.project.model.Assignment;
//import org.springframework.data.jpa.repository.JpaRepository;
//import java.util.List;
//public interface AssignmentRepository extends JpaRepository<Assignment, Long> {
//    List<Assignment> findByTechnicianId(Long technicianId);
//    List<Assignment> findByBookingId(Long bookingId);
//}

package com.sewasathi.project.repository;

import com.sewasathi.project.model.Assignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface AssignmentRepository extends JpaRepository<Assignment, Long> {

    List<Assignment> findByTechnicianId(Long technicianId);
    List<Assignment> findByBookingId(Long bookingId);
    long countByTechnicianId(Long technicianId);

    // 👇 Added
    Optional<Assignment> findFirstByBookingId(Long bookingId);

    // 👇 Added — fetch with all relations eagerly
    @Query("SELECT a FROM Assignment a " +
            "LEFT JOIN FETCH a.booking b " +
            "LEFT JOIN FETCH b.user " +
            "LEFT JOIN FETCH b.service " +
            "WHERE a.technician.id = :techId")
    List<Assignment> findAllByTechnicianId(@Param("techId") Long techId);
}