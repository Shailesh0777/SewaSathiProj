package com.sewasathi.project.repository;

import com.sewasathi.project.model.Booking;
import com.sewasathi.project.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByUser(User user);

    List<Booking> findByUserOrderByIdDesc(User user);

}