package com.sewasathi.project.repository;
import com.sewasathi.project.model.Technician;
import com.sewasathi.project.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
public interface TechnicianRepository extends JpaRepository<Technician, Long> {
  Optional<Technician> findByUser(User user);
  Optional<Technician> findByEmail(String email);
  Optional<Technician> findByUserId(Long userId);

}

//package com.sewasathi.project.repository;
//
//import com.sewasathi.project.model.Technician;
//import com.sewasathi.project.model.User;
//import org.springframework.data.jpa.repository.JpaRepository;
//import org.springframework.data.jpa.repository.Query;
//import org.springframework.data.repository.query.Param;
//import java.util.Optional;
//
//public interface TechnicianRepository extends JpaRepository<Technician, Long> {
//  Optional<Technician> findByUser(User user);
//  Optional<Technician> findByEmail(String email);
//
//
//  // 👇 Must use @Query because field is user.id not userId
//  @Query("SELECT t FROM Technician t WHERE t.user.id = :userId")
//  Optional<Technician> findByUserId(@Param("userId") Long userId);
//}