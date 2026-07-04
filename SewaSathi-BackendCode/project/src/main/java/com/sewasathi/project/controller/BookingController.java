//package com.sewasathi.project.controller;
//
//import com.sewasathi.project.config.EmailConfig;
//import com.sewasathi.project.model.*;
//import com.sewasathi.project.repository.*;
//import lombok.RequiredArgsConstructor;
//import org.springframework.http.ResponseEntity;
//import org.springframework.security.access.prepost.PreAuthorize;
//import org.springframework.security.core.Authentication;
//import org.springframework.web.bind.annotation.*;
//
//import java.time.LocalDate;
//import java.time.LocalTime;
//import java.util.*;
//import java.util.stream.Collectors;
//
//@RestController
//@RequestMapping("/api/bookings")
//@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
//@RequiredArgsConstructor
//public class BookingController {
//
//    private final BookingRepository    bookingRepo;
//    private final ServiceRepository    serviceRepo;
//    private final UserRepository       userRepo;
//    private final TechnicianRepository technicianRepo;
//    private final AssignmentRepository assignRepo;
//    private final EmailConfig          emailConfig;
//
//    private Map<String, Object> ok(Object data) { return Map.of("success", true,  "data", data); }
//    private Map<String, Object> err(String msg) { return Map.of("success", false, "error", msg); }
//
//    /**
//     * Safe booking response — only exposes what the frontend needs.
//     * Never exposes password, verificationToken, authorities etc.
//     */
//    private Map<String, Object> bookingToMap(Booking b) {
//        Map<String, Object> m = new LinkedHashMap<>();
//
//        // Booking fields
//        m.put("id",          b.getId());
//        m.put("status",      b.getStatus() != null ? b.getStatus() : "PENDING");
//        m.put("bookingDate", b.getBookingDate() != null ? b.getBookingDate().toString() : "");
//        m.put("bookingTime", b.getBookingTime() != null ? b.getBookingTime().toString() : "");
//        m.put("address",     b.getAddress() != null ? b.getAddress() : "");
//        m.put("notes",       b.getNotes()   != null ? b.getNotes()   : "");
//        m.put("amount",      b.getAmount()  != null ? b.getAmount()  : 0.0);
//
//        // Service fields — only safe fields
//        if (b.getService() != null) {
//            Sewa svc = b.getService();
//            m.put("serviceId",   svc.getId());
//            m.put("serviceName", svc.getName() != null ? svc.getName() : "");
//            m.put("serviceImage",svc.getImageUrl() != null ? svc.getImageUrl() : "");
//            m.put("category",    svc.getCategory() != null ? svc.getCategory() : "");
//            m.put("price",       svc.getPrice() != null ? svc.getPrice() : 0);
//        }
//
//        // User fields — only safe fields, NO password/token
//        if (b.getUser() != null) {
//            User u = b.getUser();
//            m.put("userId",    u.getId());
//            m.put("userName",  u.getFullName() != null ? u.getFullName() : "");
//            m.put("userEmail", u.getEmail()    != null ? u.getEmail()    : "");
//            m.put("userPhone", u.getPhone()    != null ? u.getPhone()    : "");
//        }
//
//        // Technician assignment — if this booking has an assigned technician
//        assignRepo.findByBookingId(b.getId()).stream().findFirst().ifPresent(a -> {
//            if (a.getTechnician() != null) {
//                m.put("technicianId",   a.getTechnician().getId());
//                m.put("technicianName", a.getTechnician().getName() != null
//                        ? a.getTechnician().getName() : "");
//            }
//        });
//
//        return m;
//    }
//
//    // ── POST /api/bookings ────────────────────────────────────────────────────
//    @PostMapping
//    public ResponseEntity<Map<String, Object>> create(
//            @RequestBody Map<String, Object> body,
//            Authentication auth) {
//        try {
//            User user = userRepo.findByUsername(auth.getName())
//                    .orElseThrow(() -> new RuntimeException("User not found"));
//
//            Long serviceId = Long.valueOf(body.get("serviceId").toString());
//            Sewa service = serviceRepo.findById(serviceId)
//                    .orElseThrow(() -> new RuntimeException("Service not found"));
//
//            Booking booking = Booking.builder()
//                    .user(user)
//                    .service(service)
//                    .bookingDate(
//                            body.containsKey("bookingDate") && body.get("bookingDate") != null
//                                    && !body.get("bookingDate").toString().isBlank()
//                                    ? LocalDate.parse(body.get("bookingDate").toString()) : null)
//                    .bookingTime(
//                            body.containsKey("bookingTime") && body.get("bookingTime") != null
//                                    && !body.get("bookingTime").toString().isBlank()
//                                    ? LocalTime.parse(body.get("bookingTime").toString()) : null)
//                    .address(body.getOrDefault("address", "").toString())
//                    .notes(body.getOrDefault("notes",   "").toString())
//                    .status("PENDING")
//                    .amount(service.getPrice().doubleValue())
//                    .build();
//
//            bookingRepo.save(booking);
//
//            // Auto-assign technician if customer selected one
//            // Auto-assign technician if customer selected one
//            if (body.containsKey("technicianId") && body.get("technicianId") != null) {
//                try {
//                    Long techId = Long.valueOf(body.get("technicianId").toString());
//
//                    Optional<Technician> selectedTech = technicianRepo.findById(techId);
//
//                    // Sometimes frontend sends provider userId instead of technician table id
//                    if (selectedTech.isEmpty()) {
//                        selectedTech = technicianRepo.findByUserId(techId);
//                    }
//
//                    selectedTech.ifPresent(tech -> {
//                        Assignment assignment = Assignment.builder()
//                                .booking(booking)
//                                .technician(tech)
//                                .status("ASSIGNED")
//                                .notes("Customer-selected technician")
//                                .build();
//
//                        assignRepo.save(assignment);
//                    });
//
//                } catch (Exception ignored) {
//                    // Assignment is optional — booking still created successfully
//                }
//            }
//
//
//            // Send confirmation email (non-blocking)
//            try {
//                emailConfig.sendMail(user.getEmail(),
//                        "Booking Confirmed — SewaSathi",
//                        "Hi " + user.getFullName() + ",\n\n"
//                                + "Your booking for '" + service.getName() + "' has been received.\n"
//                                + "Booking ID : #" + booking.getId() + "\n"
//                                + "Date       : " + (booking.getBookingDate() != null
//                                ? booking.getBookingDate() : "Flexible") + "\n"
//                                + "Amount     : Rs. " + booking.getAmount() + "\n\n"
//                                + "We will confirm your booking shortly.\n— SewaSathi Team");
//            } catch (Exception ignored) { /* email failure should not block booking */ }
//
//            return ResponseEntity.ok(ok(bookingToMap(booking)));
//
//        } catch (Exception e) {
//            return ResponseEntity.badRequest().body(err(e.getMessage()));
//        }
//    }
//
//    // ── GET /api/bookings/my — only current user's bookings ───────────────────
//    @GetMapping("/my")
//    public ResponseEntity<Map<String, Object>> myBookings(Authentication auth) {
//        try {
//            User user = userRepo.findByUsername(auth.getName())
//                    .orElseThrow(() -> new RuntimeException("User not found"));
//
//            List<Map<String, Object>> list = bookingRepo
//                    .findByUserOrderByIdDesc(user)
//                    .stream()
//                    .map(this::bookingToMap)
//                    .collect(Collectors.toList());
//
//            return ResponseEntity.ok(ok(list));
//        } catch (Exception e) {
//            return ResponseEntity.badRequest().body(err(e.getMessage()));
//        }
//    }
//
//    // ── GET /api/bookings/technician/me — only current technician's assigned bookings ──
//    // ── GET /api/bookings/technician/me — only current technician's assigned bookings ──
//    @GetMapping("/technician/me")
//    public ResponseEntity<Map<String, Object>> myTechnicianBookings(Authentication auth) {
//        try {
//            User user = userRepo.findByUsername(auth.getName())
//                    .orElseThrow(() -> new RuntimeException("User not found"));
//
//            Optional<Technician> techOpt = technicianRepo.findByUserId(user.getId());
//
//            if (techOpt.isEmpty()) {
//                techOpt = technicianRepo.findByEmail(user.getEmail());
//            }
//
//            if (techOpt.isEmpty()) {
//                return ResponseEntity.badRequest().body(err("Technician profile not found"));
//            }
//
//            Technician technician = techOpt.get();
//
//            List<Map<String, Object>> list = assignRepo.findByTechnicianId(technician.getId())
//                    .stream()
//                    .map(Assignment::getBooking)
//                    .filter(Objects::nonNull)
//                    .filter(b -> b.getUser() == null || !b.getUser().getId().equals(user.getId()))
//                    .map(this::bookingToMap)
//                    .collect(Collectors.toList());
//
//            return ResponseEntity.ok(ok(list));
//        } catch (Exception e) {
//            return ResponseEntity.badRequest().body(err(e.getMessage()));
//        }
//    }
//
//
//
//    // ── GET /api/bookings — all bookings (admin only) ─────────────────────────
//    @PreAuthorize("hasRole('ADMIN') or hasRole('PROVIDER')")
//    @GetMapping
//    public ResponseEntity<Map<String, Object>> allBookings() {
//
//        try {
//            List<Map<String, Object>> list = bookingRepo.findAll()
//                    .stream()
//                    .map(this::bookingToMap)
//                    .collect(Collectors.toList());
//            return ResponseEntity.ok(ok(list));
//        } catch (Exception e) {
//            return ResponseEntity.badRequest().body(err(e.getMessage()));
//        }
//    }
//
//    // ── GET /api/bookings/{id} ────────────────────────────────────────────────
//    @GetMapping("/{id}")
//    public ResponseEntity<Map<String, Object>> getById(
//            @PathVariable Long id,
//            Authentication auth) {
//        try {
//            Booking b = bookingRepo.findById(id)
//                    .orElseThrow(() -> new RuntimeException("Booking not found"));
//
//            // Only allow owner or admin to view
//            User requester = userRepo.findByUsername(auth.getName())
//                    .orElseThrow(() -> new RuntimeException("User not found"));
//
//            boolean isOwner = b.getUser().getId().equals(requester.getId());
//            boolean isAdmin = requester.getRole().name().equals("ROLE_ADMIN");
//
//            if (!isOwner && !isAdmin) {
//                return ResponseEntity.status(403).body(err("Access denied"));
//            }
//
//            return ResponseEntity.ok(ok(bookingToMap(b)));
//        } catch (Exception e) {
//            return ResponseEntity.status(404).body(err(e.getMessage()));
//        }
//    }
//
//    // ── PUT /api/bookings/{id}/status ─────────────────────────────────────────
//    @PutMapping("/{id}/status")
//    public ResponseEntity<Map<String, Object>> updateStatus(
//            @PathVariable Long id,
//            @RequestBody Map<String, String> body) {
//        try {
//            Booking b = bookingRepo.findById(id)
//                    .orElseThrow(() -> new RuntimeException("Booking not found"));
//
//            String newStatus = body.get("status");
//            if (newStatus == null || newStatus.isBlank())
//                return ResponseEntity.badRequest().body(err("Status is required"));
//
//            b.setStatus(newStatus.toUpperCase());
//            bookingRepo.save(b);
//
//            // Notify user on important status changes
//            if ("CONFIRMED".equals(b.getStatus()) || "COMPLETED".equals(b.getStatus())) {
//                try {
//                    emailConfig.sendMail(b.getUser().getEmail(),
//                            "Booking #" + b.getId() + " — " + b.getStatus(),
//                            "Hi " + b.getUser().getFullName() + ",\n\n"
//                                    + "Your booking #" + b.getId()
//                                    + " for '" + b.getService().getName()
//                                    + "' is now " + b.getStatus() + ".\n\n— SewaSathi Team");
//                } catch (Exception ignored) { /* non-blocking */ }
//            }
//
//            return ResponseEntity.ok(ok(bookingToMap(b)));
//        } catch (Exception e) {
//            return ResponseEntity.badRequest().body(err(e.getMessage()));
//        }
//    }
//
//    // ── PUT /api/bookings/{id}/cancel ─────────────────────────────────────────
//    @PutMapping("/{id}/cancel")
//    public ResponseEntity<Map<String, Object>> cancel(
//            @PathVariable Long id,
//            Authentication auth) {
//        try {
//            Booking b = bookingRepo.findById(id)
//                    .orElseThrow(() -> new RuntimeException("Booking not found"));
//
//            // Only the booking owner can cancel
//            if (!b.getUser().getUsername().equals(auth.getName()))
//                return ResponseEntity.status(403).body(err("Not your booking"));
//
//            if ("COMPLETED".equals(b.getStatus()))
//                return ResponseEntity.badRequest().body(err("Cannot cancel a completed booking"));
//
//            b.setStatus("CANCELLED");
//            bookingRepo.save(b);
//            return ResponseEntity.ok(ok(bookingToMap(b)));
//        } catch (Exception e) {
//            return ResponseEntity.badRequest().body(err(e.getMessage()));
//        }
//    }
//
//    // ── DELETE /api/bookings/{id} ─────────────────────────────────────────────
//    @PreAuthorize("hasRole('ADMIN')")
//    @DeleteMapping("/{id}")
//    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
//        if (!bookingRepo.existsById(id))
//            return ResponseEntity.status(404).body(err("Booking not found"));
//        bookingRepo.deleteById(id);
//        return ResponseEntity.ok(Map.of("success", true, "message", "Booking deleted"));
//    }
//}
//


package com.sewasathi.project.controller;

import com.sewasathi.project.config.EmailConfig;
import com.sewasathi.project.model.*;
import com.sewasathi.project.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
@RequiredArgsConstructor
public class BookingController {

    private final BookingRepository    bookingRepo;
    private final ServiceRepository    serviceRepo;
    private final UserRepository       userRepo;
    private final TechnicianRepository technicianRepo;
    private final AssignmentRepository assignRepo;
    private final EmailConfig          emailConfig;

    private Map<String, Object> ok(Object data) { return Map.of("success", true,  "data", data); }
    private Map<String, Object> err(String msg) { return Map.of("success", false, "error", msg); }

    private Map<String, Object> bookingToMap(Booking b) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id",          b.getId());
        m.put("status",      b.getStatus() != null ? b.getStatus() : "PENDING");
        m.put("bookingDate", b.getBookingDate() != null ? b.getBookingDate().toString() : "");
        m.put("bookingTime", b.getBookingTime() != null ? b.getBookingTime().toString() : "");
        m.put("address",     b.getAddress() != null ? b.getAddress() : "");
        m.put("notes",       b.getNotes()   != null ? b.getNotes()   : "");
        m.put("amount",      b.getAmount()  != null ? b.getAmount()  : 0.0);

        if (b.getService() != null) {
            Sewa svc = b.getService();
            m.put("serviceId",    svc.getId());
            m.put("serviceName",  svc.getName()     != null ? svc.getName()     : "");
            m.put("serviceImage", svc.getImageUrl() != null ? svc.getImageUrl() : "");
            m.put("category",     svc.getCategory() != null ? svc.getCategory() : "");
            m.put("price",        svc.getPrice()    != null ? svc.getPrice()    : 0);
        }

        if (b.getUser() != null) {
            User u = b.getUser();
            m.put("userId",    u.getId());
            m.put("userName",  u.getFullName() != null ? u.getFullName() : "");
            m.put("userEmail", u.getEmail()    != null ? u.getEmail()    : "");
            m.put("userPhone", u.getPhone()    != null ? u.getPhone()    : "");
        }

        // 👇 Fixed: use findByBookingId — returns technician name correctly
        try {
            List<Assignment> assignments = assignRepo.findByBookingId(b.getId());
            if (!assignments.isEmpty()) {
                Assignment a = assignments.get(0);
                if (a.getTechnician() != null) {
                    m.put("technicianId",   a.getTechnician().getId());
                    m.put("technicianName", a.getTechnician().getName() != null
                            ? a.getTechnician().getName() : "");
                }
            }
        } catch (Exception ignored) {}

        return m;
    }

    // ── POST /api/bookings ────────────────────────────────────────────────────
    @PostMapping
    public ResponseEntity<Map<String, Object>> create(
            @RequestBody Map<String, Object> body,
            Authentication auth) {
        try {
            User user = userRepo.findByUsername(auth.getName())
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
                    .notes(body.getOrDefault("notes",   "").toString())
                    .status("PENDING")
                    .amount(service.getPrice().doubleValue())
                    .build();

            bookingRepo.save(booking);

            // 👇 Fixed: properly resolve technician ID
            Technician assignedTech = null;
            if (body.containsKey("technicianId") && body.get("technicianId") != null) {
                try {
                    Long techId = Long.valueOf(body.get("technicianId").toString());

                    // First try technicians table directly
                    Optional<Technician> techOpt = technicianRepo.findById(techId);

                    // If not found, try by userId (frontend may send userId)
                    if (techOpt.isEmpty()) {
                        techOpt = technicianRepo.findByUserId(techId);
                    }

                    if (techOpt.isPresent()) {
                        assignedTech = techOpt.get();
                        Assignment assignment = Assignment.builder()
                                .booking(booking)
                                .technician(assignedTech)
                                .status("ASSIGNED")
                                .notes("Customer-selected technician")
                                .build();
                        assignRepo.save(assignment);
                        log.info("Assignment created: booking {} → technician {}",
                                booking.getId(), assignedTech.getId());
                    }
                } catch (Exception e) {
                    log.warn("Assignment failed (non-critical): {}", e.getMessage());
                }
            }

            // Email to customer
            try {
                emailConfig.sendMail(user.getEmail(),
                        "Booking Confirmed — SewaSathi",
                        "Hi " + user.getFullName() + ",\n\n"
                                + "Your booking for '" + service.getName() + "' has been received.\n"
                                + "Booking ID : #" + booking.getId() + "\n"
                                + "Date       : " + (booking.getBookingDate() != null
                                ? booking.getBookingDate() : "Flexible") + "\n"
                                + "Amount     : Rs. " + booking.getAmount() + "\n\n"
                                + "— SewaSathi Team");
            } catch (Exception ignored) {}

            // 👇 Email to technician
            if (assignedTech != null) {
                final Technician tech = assignedTech;
                try {
                    emailConfig.sendMail(
                            tech.getEmail(),
                            "🔔 New Booking — SewaSathi",
                            "Hi " + tech.getName() + ",\n\n"
                                    + "A customer has selected you for a booking!\n\n"
                                    + "Service  : " + service.getName() + "\n"
                                    + "Customer : " + user.getFullName() + "\n"
                                    + "Phone    : " + (user.getPhone() != null ? user.getPhone() : "—") + "\n"
                                    + "Date     : " + (booking.getBookingDate() != null
                                    ? booking.getBookingDate() : "Flexible") + "\n"
                                    + "Address  : " + booking.getAddress() + "\n"
                                    + "Amount   : Rs. " + booking.getAmount() + "\n\n"
                                    + "Login to confirm: http://localhost:5173/provider/dashboard\n\n"
                                    + "— SewaSathi Team"
                    );
                } catch (Exception ignored) {}
            }

            return ResponseEntity.ok(ok(bookingToMap(booking)));

        } catch (Exception e) {
            return ResponseEntity.badRequest().body(err(e.getMessage()));
        }
    }

    // ── GET /api/bookings/my ──────────────────────────────────────────────────
    @GetMapping("/my")
    public ResponseEntity<Map<String, Object>> myBookings(Authentication auth) {
        try {
            User user = userRepo.findByUsername(auth.getName())
                    .orElseThrow(() -> new RuntimeException("User not found"));

            List<Map<String, Object>> list = bookingRepo
                    .findByUserOrderByIdDesc(user)
                    .stream()
                    .map(this::bookingToMap)
                    .collect(Collectors.toList());

            return ResponseEntity.ok(ok(list));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(err(e.getMessage()));
        }
    }

    // ── GET /api/bookings/technician/me ──────────────────────────────────────
    // 👇 Fixed: only returns bookings for the logged-in technician
    @GetMapping("/technician/me")
    public ResponseEntity<Map<String, Object>> myTechnicianBookings(Authentication auth) {
        try {
            User user = userRepo.findByUsername(auth.getName())
                    .orElseThrow(() -> new RuntimeException("User not found"));

            log.info("Fetching technician bookings for user: {} email: {}",
                    user.getId(), user.getEmail());

            // Step 1: Find technician record by user.id
            Optional<Technician> techOpt = technicianRepo.findByUserId(user.getId());

            // Step 2: Fallback — find by email
            if (techOpt.isEmpty()) {
                techOpt = technicianRepo.findByEmail(user.getEmail());
                if (techOpt.isPresent()) {
                    log.info("Found technician by email fallback");
                }
            }

            if (techOpt.isEmpty()) {
                log.warn("No technician record for user {} ({})",
                        user.getId(), user.getEmail());
                return ResponseEntity.badRequest()
                        .body(err("Technician profile not found. Contact admin."));
            }

            Technician tech = techOpt.get();
            log.info("Found technician id: {} name: {}", tech.getId(), tech.getName());

            // Step 3: Get ONLY assignments for THIS technician
            List<Assignment> myAssignments = assignRepo.findByTechnicianId(tech.getId());
            log.info("Found {} assignments for technician {}", myAssignments.size(), tech.getId());

            // Step 4: Return bookings — exclude technician's own bookings
            List<Map<String, Object>> list = myAssignments.stream()
                    .filter(a -> a.getBooking() != null)
                    .filter(a -> a.getBooking().getUser() == null
                            || !a.getBooking().getUser().getId().equals(user.getId()))
                    .map(a -> bookingToMap(a.getBooking()))
                    .collect(Collectors.toList());

            log.info("Returning {} bookings for technician {}", list.size(), tech.getId());
            return ResponseEntity.ok(ok(list));

        } catch (Exception e) {
            log.error("Error fetching technician bookings: {}", e.getMessage());
            return ResponseEntity.badRequest().body(err(e.getMessage()));
        }
    }

    // ── GET /api/bookings/provider ────────────────────────────────────────────
    @GetMapping("/provider")
    public ResponseEntity<Map<String, Object>> providerBookings(Authentication auth) {
        try {
            User user = userRepo.findByUsername(auth.getName())
                    .orElseThrow(() -> new RuntimeException("User not found"));

            Optional<Technician> techOpt = technicianRepo.findByUserId(user.getId());
            if (techOpt.isEmpty()) {
                techOpt = technicianRepo.findByEmail(user.getEmail());
            }

            if (techOpt.isEmpty()) {
                return ResponseEntity.ok(ok(List.of()));
            }

            Technician tech = techOpt.get();
            List<Assignment> myAssignments = assignRepo.findByTechnicianId(tech.getId());

            List<Map<String, Object>> list = myAssignments.stream()
                    .filter(a -> a.getBooking() != null)
                    .filter(a -> a.getBooking().getUser() == null
                            || !a.getBooking().getUser().getId().equals(user.getId()))
                    .map(a -> bookingToMap(a.getBooking()))
                    .collect(Collectors.toList());

            return ResponseEntity.ok(ok(list));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(err(e.getMessage()));
        }
    }

    // ── GET /api/bookings — admin only ────────────────────────────────────────
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    public ResponseEntity<Map<String, Object>> allBookings() {
        try {
            List<Map<String, Object>> list = bookingRepo.findAll()
                    .stream()
                    .map(this::bookingToMap)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(ok(list));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(err(e.getMessage()));
        }
    }

    // ── GET /api/bookings/{id} ────────────────────────────────────────────────
    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getById(
            @PathVariable Long id,
            Authentication auth) {
        try {
            Booking b = bookingRepo.findById(id)
                    .orElseThrow(() -> new RuntimeException("Booking not found"));

            User requester = userRepo.findByUsername(auth.getName())
                    .orElseThrow(() -> new RuntimeException("User not found"));

            boolean isOwner = b.getUser().getId().equals(requester.getId());
            boolean isAdmin = requester.getRole().name().equals("ROLE_ADMIN");

            // 👇 Also allow assigned technician to view
            boolean isAssignedTech = false;
            Optional<Technician> techOpt = technicianRepo.findByUserId(requester.getId());
            if (techOpt.isEmpty()) techOpt = technicianRepo.findByEmail(requester.getEmail());
            if (techOpt.isPresent()) {
                final Long techId = techOpt.get().getId();
                isAssignedTech = assignRepo.findByBookingId(id).stream()
                        .anyMatch(a -> a.getTechnician() != null
                                && a.getTechnician().getId().equals(techId));
            }

            if (!isOwner && !isAdmin && !isAssignedTech) {
                return ResponseEntity.status(403).body(err("Access denied"));
            }

            return ResponseEntity.ok(ok(bookingToMap(b)));
        } catch (Exception e) {
            return ResponseEntity.status(404).body(err(e.getMessage()));
        }
    }

    // ── PUT /api/bookings/{id}/status ─────────────────────────────────────────
    // 👇 Fixed: technician can only update their OWN assigned bookings
    @PutMapping("/{id}/status")
    public ResponseEntity<Map<String, Object>> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            Authentication auth) {
        try {
            Booking b = bookingRepo.findById(id)
                    .orElseThrow(() -> new RuntimeException("Booking not found"));

            User requester = userRepo.findByUsername(auth.getName())
                    .orElseThrow(() -> new RuntimeException("User not found"));

            boolean isAdmin = requester.getRole().name().equals("ROLE_ADMIN");

            // 👇 Non-admin must be assigned technician for THIS booking
            if (!isAdmin) {
                Optional<Technician> techOpt = technicianRepo.findByUserId(requester.getId());
                if (techOpt.isEmpty()) {
                    techOpt = technicianRepo.findByEmail(requester.getEmail());
                }

                if (techOpt.isPresent()) {
                    final Long techId = techOpt.get().getId();
                    boolean isAssigned = assignRepo.findByBookingId(id).stream()
                            .anyMatch(a -> a.getTechnician() != null
                                    && a.getTechnician().getId().equals(techId));

                    if (!isAssigned) {
                        return ResponseEntity.status(403)
                                .body(err("You are not assigned to this booking"));
                    }
                }
            }

            String newStatus = body.get("status");
            if (newStatus == null || newStatus.isBlank())
                return ResponseEntity.badRequest().body(err("Status is required"));

            b.setStatus(newStatus.toUpperCase());
            bookingRepo.save(b);

            // Email customer on status change
            if ("CONFIRMED".equals(b.getStatus()) || "COMPLETED".equals(b.getStatus())) {
                try {
                    emailConfig.sendMail(b.getUser().getEmail(),
                            "Booking #" + b.getId() + " — " + b.getStatus(),
                            "Hi " + b.getUser().getFullName() + ",\n\n"
                                    + "Your booking #" + b.getId()
                                    + " for '" + b.getService().getName()
                                    + "' is now " + b.getStatus() + ".\n\n— SewaSathi Team");
                } catch (Exception ignored) {}
            }

            return ResponseEntity.ok(ok(bookingToMap(b)));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(err(e.getMessage()));
        }
    }

    // ── PUT /api/bookings/{id}/cancel ─────────────────────────────────────────
    @PutMapping("/{id}/cancel")
    public ResponseEntity<Map<String, Object>> cancel(
            @PathVariable Long id,
            Authentication auth) {
        try {
            Booking b = bookingRepo.findById(id)
                    .orElseThrow(() -> new RuntimeException("Booking not found"));

            if ("COMPLETED".equals(b.getStatus()))
                return ResponseEntity.badRequest().body(err("Cannot cancel a completed booking"));

            b.setStatus("CANCELLED");
            bookingRepo.save(b);
            return ResponseEntity.ok(ok(bookingToMap(b)));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(err(e.getMessage()));
        }
    }

    // ── DELETE /api/bookings/{id} ─────────────────────────────────────────────
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        if (!bookingRepo.existsById(id))
            return ResponseEntity.status(404).body(err("Booking not found"));
        bookingRepo.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true, "message", "Booking deleted"));
    }
}