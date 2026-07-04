package com.sewasathi.project.service;

import com.sewasathi.project.model.*;
import com.sewasathi.project.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class BookingService {

    private final BookingRepository bookingRepo;
    private final ServiceRepository serviceRepo;
    private final UserRepository userRepo;
    private final TechnicianRepository technicianRepo;
    private final AssignmentRepository assignRepo;

    // ─────────────────────────────────────────────
    // 1. CREATE BOOKING (MATCHES CONTROLLER BODY)
    public Booking createBooking(Map<String, Object> body, String username) {

        User user = userRepo.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Long serviceId = Long.valueOf(body.get("serviceId").toString());

        Sewa service = serviceRepo.findById(serviceId)
                .orElseThrow(() -> new RuntimeException("Service not found"));

        Booking booking = Booking.builder()
                .user(user)
                .service(service)
                .bookingDate(
                        body.containsKey("bookingDate") && body.get("bookingDate") != null
                                && !body.get("bookingDate").toString().isBlank()
                                ? LocalDate.parse(body.get("bookingDate").toString()) : null)
                .bookingTime(
                        body.containsKey("bookingTime") && body.get("bookingTime") != null
                                && !body.get("bookingTime").toString().isBlank()
                                ? LocalTime.parse(body.get("bookingTime").toString()) : null)
                .address(body.getOrDefault("address", "").toString())
                .notes(body.getOrDefault("notes", "").toString())
                .status("PENDING")
                .amount(service.getPrice() != null ? service.getPrice().doubleValue() : 0.0)
                .build();

        Booking saved = bookingRepo.save(booking);

        // Technician assignment
        if (body.containsKey("technicianId") && body.get("technicianId") != null) {
            try {
                Long techId = Long.valueOf(body.get("technicianId").toString());

                technicianRepo.findById(techId).ifPresent(tech -> {
                    Assignment assignment = Assignment.builder()
                            .booking(saved)
                            .technician(tech)
                            .status("ASSIGNED")
                            .notes("Customer-selected technician")
                            .build();

                    assignRepo.save(assignment);
                });

            } catch (Exception ignored) {}
        }

        return saved;
    }

    // ─────────────────────────────────────────────
    // 2. GET MY BOOKINGS
    public List<Booking> getUserBookings(String username) {

        User user = userRepo.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return bookingRepo.findByUserOrderByIdDesc(user);
    }

    // ─────────────────────────────────────────────
    // 3. GET ALL BOOKINGS
    public List<Booking> getAllBookings() {
        return bookingRepo.findAll();
    }

    // ─────────────────────────────────────────────
    // 4. GET BY ID
    public Booking getBookingById(Long id) {
        return bookingRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found"));
    }

    // ─────────────────────────────────────────────
    // 5. UPDATE STATUS
    public Booking updateStatus(Long id, String status) {

        Booking booking = bookingRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        booking.setStatus(status.toUpperCase());

        return bookingRepo.save(booking);
    }

    // ─────────────────────────────────────────────
    // 6. CANCEL BOOKING
    public Booking cancelBooking(Long id, String username) {

        Booking booking = bookingRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (!booking.getUser().getUsername().equals(username)) {
            throw new RuntimeException("Not your booking");
        }

        if ("COMPLETED".equals(booking.getStatus())) {
            throw new RuntimeException("Cannot cancel completed booking");
        }

        booking.setStatus("CANCELLED");

        return bookingRepo.save(booking);
    }

    // ─────────────────────────────────────────────
    // 7. DELETE BOOKING
    public void deleteBooking(Long id) {

        if (!bookingRepo.existsById(id)) {
            throw new RuntimeException("Booking not found");
        }

        bookingRepo.deleteById(id);
    }
}