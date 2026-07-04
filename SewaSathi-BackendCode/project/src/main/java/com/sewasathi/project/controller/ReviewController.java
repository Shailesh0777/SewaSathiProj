package com.sewasathi.project.controller;

import com.sewasathi.project.model.*;
import com.sewasathi.project.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/reviews")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewRepository  reviewRepo;
    private final BookingRepository bookingRepo;
    private final AssignmentRepository assignmentRepo;
    private final ServiceRepository serviceRepo;
    private final TechnicianRepository technicianRepo;
    private final UserRepository    userRepo;

    private Map<String, Object> ok(Object d)  { return Map.of("success", true,  "data", d); }
    private Map<String, Object> err(String m) { return Map.of("success", false, "error", m); }

    private Map<String, Object> toMap(Review r) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id",          r.getId());
        m.put("rating",      r.getRating());
        m.put("comment",     r.getComment());
        m.put("userId",      r.getUser().getId());
        m.put("userName",    r.getUser().getFullName());
        m.put("serviceId",   r.getService().getId());
        m.put("serviceName", r.getService().getName());
        Technician technician = r.getTechnician();
        if (technician == null && r.getBooking() != null) {
            technician = assignmentRepo.findFirstByBookingId(r.getBooking().getId())
                    .map(Assignment::getTechnician)
                    .orElse(null);
        }
        if (technician != null) {
            m.put("technicianId",   technician.getId());
            m.put("technicianName", technician.getName());
        }
        if (r.getBooking() != null) m.put("bookingId", r.getBooking().getId());
        return m;
    }

    // ── Add review ────────────────────────────────────────────────────────────
    @PostMapping
    public ResponseEntity<Map<String, Object>> add(
            @RequestBody Map<String, Object> body,
            Authentication auth) {
        try {
            User user = userRepo.findByUsername(auth.getName())
                    .orElseThrow(() -> new RuntimeException("User not found"));

            Long serviceId = Long.valueOf(body.get("serviceId").toString());
            Sewa service = serviceRepo.findById(serviceId)
                    .orElseThrow(() -> new RuntimeException("Service not found"));

            int rating = Integer.parseInt(body.get("rating").toString());
            if (rating < 1 || rating > 5) throw new RuntimeException("Rating must be 1-5");

            Booking booking = null;
            if (body.containsKey("bookingId") && body.get("bookingId") != null) {
                Long bid = Long.valueOf(body.get("bookingId").toString());
                booking = bookingRepo.findById(bid).orElse(null);
            }

                Technician technician = null;
                if (body.containsKey("technicianId") && body.get("technicianId") != null) {
                Long techId = Long.valueOf(body.get("technicianId").toString());
                technician = technicianRepo.findById(techId)
                    .orElseThrow(() -> new RuntimeException("Technician not found"));
            } else if (booking != null) {
                technician = assignmentRepo.findFirstByBookingId(booking.getId())
                        .map(Assignment::getTechnician)
                        .orElse(null);
                }

            Review review = Review.builder()
                    .user(user).service(service).technician(technician).booking(booking)
                    .rating(rating)
                    .comment(body.getOrDefault("comment", "").toString())
                    .build();

            reviewRepo.save(review);

            // Update service average rating
            List<Review> allReviews = reviewRepo.findByServiceId(serviceId);
            double avg = allReviews.stream().mapToInt(Review::getRating).average().orElse(0);
            service.setRating(Math.round(avg * 10.0) / 10.0);
            service.setReviewCount(allReviews.size());
            serviceRepo.save(service);

            return ResponseEntity.ok(ok(toMap(review)));
        } catch (Exception e) { return ResponseEntity.badRequest().body(err(e.getMessage())); }
    }

    // ── Get by service ────────────────────────────────────────────────────────
    @GetMapping("/service/{serviceId}")
    public ResponseEntity<Map<String, Object>> byService(@PathVariable Long serviceId) {
        return ResponseEntity.ok(ok(reviewRepo.findByServiceId(serviceId)
                .stream().map(this::toMap).collect(Collectors.toList())));
    }

    // ── Get my reviews ────────────────────────────────────────────────────────
    @GetMapping("/my")
    public ResponseEntity<Map<String, Object>> myReviews(Authentication auth) {
        try {
            User user = userRepo.findByUsername(auth.getName())
                    .orElseThrow(() -> new RuntimeException("User not found"));
            return ResponseEntity.ok(ok(reviewRepo.findByUserId(user.getId())
                    .stream().map(this::toMap).collect(Collectors.toList())));
        } catch (Exception e) { return ResponseEntity.badRequest().body(err(e.getMessage())); }
    }

    // ── Update review ─────────────────────────────────────────────────────────
    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body,
            Authentication auth) {
        try {
            Review r = reviewRepo.findById(id)
                    .orElseThrow(() -> new RuntimeException("Review not found"));
            if (!r.getUser().getUsername().equals(auth.getName()))
                return ResponseEntity.status(403).body(err("Not your review"));
            if (body.containsKey("rating"))  r.setRating(Integer.parseInt(body.get("rating").toString()));
            if (body.containsKey("comment")) r.setComment(body.get("comment").toString());
            return ResponseEntity.ok(ok(toMap(reviewRepo.save(r))));
        } catch (Exception e) { return ResponseEntity.badRequest().body(err(e.getMessage())); }
    }

    // ── Delete review ─────────────────────────────────────────────────────────
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id, Authentication auth) {
        try {
            Review r = reviewRepo.findById(id)
                    .orElseThrow(() -> new RuntimeException("Review not found"));
            if (!r.getUser().getUsername().equals(auth.getName()))
                return ResponseEntity.status(403).body(err("Not your review"));
            reviewRepo.deleteById(id);
            return ResponseEntity.ok(Map.of("success", true, "message", "Review deleted"));
        } catch (Exception e) { return ResponseEntity.badRequest().body(err(e.getMessage())); }
    }
}