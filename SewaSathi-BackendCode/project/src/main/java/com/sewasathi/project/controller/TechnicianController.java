//package com.sewasathi.project.controller;
//
//import com.sewasathi.project.dto.TechnicianRegisterRequest;
//import com.sewasathi.project.model.*;
//import com.sewasathi.project.repository.*;
//import com.sewasathi.project.service.TechnicianService;
//import lombok.RequiredArgsConstructor;
//import org.springframework.http.ResponseEntity;
//import org.springframework.security.access.prepost.PreAuthorize;
//import org.springframework.web.bind.annotation.*;
//
//import java.util.*;
//import java.util.stream.Collectors;
//

// * TechnicianController
// *
// * GET /api/technicians returns TWO types of available technicians:
// * 1. Users who registered as professionals and were APPROVED by admin
// *    (stored in users table with role = ROLE_PROVIDER and status = ACTIVE)
// * 2. Manually registered technicians in the technicians table
// *
// * This way, when a customer goes to checkout and sees "Choose Technician",
// * all approved providers will appear in the list.
// */
//@RestController
//@RequestMapping("/api/technicians")
//@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
//@RequiredArgsConstructor
//public class TechnicianController {
//
//    private final TechnicianRepository techRepo;
//    private final UserRepository       userRepo;
//    private final TechnicianService technicianService;
//
//    private final ProfessionalApplicationRepository appRepo;
//
//
//    private Map<String, Object> ok(Object d)  { return Map.of("success", true,  "data", d); }
//    private Map<String, Object> err(String m) { return Map.of("success", false, "error", m); }
//
//    // ── Map Technician entity ─────────────────────────────────────────────────
//    private Map<String, Object> techToMap(Technician t) {
//        Map<String, Object> m = new LinkedHashMap<>();
//        m.put("id",     t.getId());
//        m.put("name",   t.getName()  != null ? t.getName()  : "");
//        m.put("email",  t.getEmail() != null ? t.getEmail() : "");
//        m.put("phone",  t.getPhone() != null ? t.getPhone() : "");
//        m.put("status", t.getStatus() != null ? t.getStatus().name() : "ACTIVE");
//        m.put("userId", t.getUser()  != null ? t.getUser().getId()   : null);
//
//        m.put("address", t.getAddress() != null ? t.getAddress() : "");
//        m.put("serviceTypes", t.getServiceTypes() != null ? t.getServiceTypes() : "");
//        m.put("experience", t.getExperience() != null ? t.getExperience() : "");
//        m.put("panCardImage", t.getPanImage() != null ? t.getPanImage() : "");
//        m.put("citizenshipImage1", t.getCitizenshipImage() != null ? t.getCitizenshipImage() : "");
//        m.put("citizenshipImage2", "");
//
//        return m;
//
//    }
//
//    // ── Map approved Provider (User with ROLE_PROVIDER) ───────────────────────
//    private Map<String, Object> providerToMap(User u) {
//        Map<String, Object> m = new LinkedHashMap<>();
//        // Use user's id as technician id for frontend
//        m.put("id",     u.getId());
//        m.put("name",   u.getFullName() != null ? u.getFullName() : u.getUsername());
//        m.put("email",  u.getEmail()    != null ? u.getEmail()    : "");
//        m.put("phone",  u.getPhone()    != null ? u.getPhone()    : "");
//        m.put("status", "ACTIVE");
//        m.put("userId", u.getId());
//        return m;
//    }
//
//
//    @PreAuthorize("hasRole('ADMIN')")
//    @PostMapping("/register")
//    public ResponseEntity<Map<String, Object>> create(
//            @RequestBody TechnicianRegisterRequest request) {
//        try {
//            Technician technician = technicianService.registerTechnician(request);
//            return ResponseEntity.ok(ok(techToMap(technician)));
//        } catch (Exception e) {
//            return ResponseEntity.badRequest().body(err(e.getMessage()));
//        }
//    }
//
//
//
//    /**
//     * GET /api/technicians
//     *
//     * Returns all available technicians for customers to choose from.
//     * Combines:
//     * 1. Approved providers (ROLE_PROVIDER + ACTIVE from users table)
//     * 2. Active technicians from technicians table
//     * Deduplicates by userId to avoid showing same person twice.
//     */
//    @GetMapping
//    public ResponseEntity<Map<String, Object>> getAll() {
//        try {
//            List<Map<String, Object>> result = new ArrayList<>();
//
//            // ── 1. Get approved providers from users table ────────────────────
//            List<User> approvedProviders = userRepo.findByRole(Role.ROLE_PROVIDER)
//                    .stream()
//                    .filter(u -> u.getStatus() == UserStatus.ACTIVE)
//                    .collect(Collectors.toList());
//
//            // Track user IDs already added
//            Set<Long> addedUserIds = new HashSet<>();
//
//            for (User provider : approvedProviders) {
//                result.add(providerToMap(provider));
//                addedUserIds.add(provider.getId());
//            }
//
//            // ── 2. Get active technicians from technicians table ──────────────
//            // Only add if their userId is not already in the result
//            List<Technician> technicians = techRepo.findAll()
//                    .stream()
//                    .filter(t -> t.getStatus() == UserStatus.ACTIVE)
//                    .filter(t -> t.getUser() == null || !addedUserIds.contains(t.getUser().getId()))
//                    .collect(Collectors.toList());
//
//            for (Technician tech : technicians) {
//                result.add(techToMap(tech));
//            }
//
//            return ResponseEntity.ok(ok(result));
//
//        } catch (Exception e) {
//            return ResponseEntity.status(500).body(err("Failed to load technicians: " + e.getMessage()));
//        }
//    }
//
//    @GetMapping("/user/{userId}")
//    public ResponseEntity<Map<String, Object>> getByUserId(@PathVariable Long userId) {
//        Optional<Technician> technician = techRepo.findByUserId(userId);
//
//        if (technician.isPresent()) {
//            return ResponseEntity.ok(ok(techToMap(technician.get())));
//        }
//
//        return ResponseEntity.status(404).body(err("Technician not found for user id: " + userId));
//    }
//
//
//    /**
//     * GET /api/technicians/{id}
//     * Get a specific technician/provider by ID.
//     */
//    @GetMapping("/{id}")
//    public ResponseEntity<Map<String, Object>> getById(@PathVariable Long id) {
//        // 1. Check technicians table first
//        Optional<Technician> tech = techRepo.findById(id);
//        if (tech.isPresent()) {
//            return ResponseEntity.ok(ok(techToMap(tech.get())));
//        }
//
//        // 2. Check if it's a provider user
//        Optional<User> providerUser = userRepo.findById(id);
//        if (providerUser.isPresent() && providerUser.get().getRole() == Role.ROLE_PROVIDER) {
//            return ResponseEntity.ok(ok(providerToMap(providerUser.get())));
//        }
//
//        return ResponseEntity.status(404).body(err("Technician not found with id: " + id));
//    }
//
//    /**
//     * PUT /api/technicians/{id}
//     * Admin can update technician status.
//     */
//    @PreAuthorize("hasRole('ADMIN')")
//    @PutMapping("/{id}")
//    public ResponseEntity<Map<String, Object>> update(
//            @PathVariable Long id,
//            @RequestBody Map<String, String> body) {
//        try {
//            Technician t = techRepo.findById(id)
//                    .orElseThrow(() -> new RuntimeException("Technician not found: " + id));
//            if (body.containsKey("status"))
//                t.setStatus(UserStatus.valueOf(body.get("status").toUpperCase()));
//            if (body.containsKey("name"))  t.setName(body.get("name"));
//            if (body.containsKey("phone")) t.setPhone(body.get("phone"));
//            return ResponseEntity.ok(ok(techToMap(techRepo.save(t))));
//        } catch (Exception e) {
//            return ResponseEntity.badRequest().body(err(e.getMessage()));
//        }
//    }
//
//    /**
//     * DELETE /api/technicians/{id}
//     * Admin can delete a technician record.
//     */
//    @PreAuthorize("hasRole('ADMIN')")
//    @DeleteMapping("/{id}")
//    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
//        if (!techRepo.existsById(id))
//            return ResponseEntity.status(404).body(err("Technician not found: " + id));
//        techRepo.deleteById(id);
//        return ResponseEntity.ok(Map.of("success", true, "message", "Technician deleted"));
//    }
//}




package com.sewasathi.project.controller;

import com.sewasathi.project.dto.TechnicianRegisterRequest;
import com.sewasathi.project.model.*;
import com.sewasathi.project.repository.*;
import com.sewasathi.project.service.TechnicianService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

/**
 * TechnicianController
 *
 * GET /api/technicians returns ALL available technicians:
 * 1. Manually registered technicians (technicians table)
 * 2. Approved providers (users with ROLE_PROVIDER + ACTIVE)
 *    → includes their application data (serviceTypes, experience, documents)
 *
 * Both types appear in:
 * - Customer checkout → Choose Technician
 * - Provider Panel → All Technicians tab
 */
@RestController
@RequestMapping("/api/technicians")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
@RequiredArgsConstructor
public class TechnicianController {

    private final TechnicianRepository              techRepo;
    private final UserRepository                    userRepo;
    private final TechnicianService                 technicianService;
    private final ProfessionalApplicationRepository appRepo;  // ← fetch application data

    private Map<String, Object> ok(Object d)  { return Map.of("success", true,  "data", d); }
    private Map<String, Object> err(String m) { return Map.of("success", false, "error", m); }

    // ── Map Technician entity (manually registered by admin) ──────────────────
    private Map<String, Object> techToMap(Technician t) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id",               t.getId());
        m.put("name",             t.getName()            != null ? t.getName()            : "");
        m.put("email",            t.getEmail()           != null ? t.getEmail()           : "");
        m.put("phone",            t.getPhone()           != null ? t.getPhone()           : "");
        m.put("status",           t.getStatus()          != null ? t.getStatus().name()   : "ACTIVE");
        m.put("userId",           t.getUser()            != null ? t.getUser().getId()    : null);
        m.put("address",          t.getAddress()         != null ? t.getAddress()         : "");
        m.put("serviceTypes",     t.getServiceTypes()    != null ? t.getServiceTypes()    : "");
        m.put("experience",       t.getExperience()      != null ? t.getExperience()      : "");
        m.put("panCardImage",     t.getPanImage()        != null ? t.getPanImage()        : "");
        m.put("citizenshipFrontImage",t.getCitizenshipImage()!= null ? t.getCitizenshipImage(): "");
        m.put("citizenshipImage2","");
        return m;
    }

    /**
     * Map approved Provider (User with ROLE_PROVIDER).
     * Fetches their professional application to get:
     * serviceTypes, experience, address, panCardImage, citizenshipImage1, citizenshipImage2
     */
    private Map<String, Object> providerToMap(User u) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id",     u.getId());
        m.put("name",   u.getFullName() != null ? u.getFullName() : u.getUsername());
        m.put("email",  u.getEmail()    != null ? u.getEmail()    : "");
        m.put("phone",  u.getPhone()    != null ? u.getPhone()    : "");
        m.put("status", "ACTIVE");
        m.put("userId", u.getId());

        // Default empty values
        m.put("serviceTypes",     "");
        m.put("experience",       "");
        m.put("address",          "");
        m.put("panCardImage",     "");
        m.put("citizenshipFrontImage","");
        m.put("citizenshipBackImage","");

        // Fetch application data for this approved provider
        try {
            appRepo.findByUser(u).ifPresent(app -> {
                if (app.getServiceTypes()     != null) m.put("serviceTypes",     app.getServiceTypes());
                if (app.getExperience()       != null) m.put("experience",       app.getExperience());
                if (app.getAddress()          != null) m.put("address",          app.getAddress());
                if (app.getPanCardImage()     != null) m.put("panCardImage",     app.getPanCardImage());
                if (app.getCitizenshipImage1()!= null) m.put("citizenshipFrontImage",app.getCitizenshipImage1());
                if (app.getCitizenshipImage2()!= null) m.put("citizenshipBackImage",app.getCitizenshipImage2());
                // Also override phone from application if user phone is empty
                if (u.getPhone() == null && app.getPhone() != null) m.put("phone", app.getPhone());
            });
        } catch (Exception ignored) {
            // If no application found, defaults remain
        }

        return m;
    }

    // ── POST /api/technicians/register (admin registers technician directly) ──
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> create(
            @RequestBody TechnicianRegisterRequest request) {
        try {
            Technician technician = technicianService.registerTechnician(request);
            return ResponseEntity.ok(ok(techToMap(technician)));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(err(e.getMessage()));
        }
    }

    /**
     * GET /api/technicians
     *
     * Returns ALL available technicians combining two sources:
     * 1. Manually registered technicians (technicians table) — have full data already
     * 2. Approved providers (ROLE_PROVIDER + ACTIVE users) — fetch application data
     *
     * Deduplicates by userId to avoid showing same person twice.
     */
    @GetMapping
    public ResponseEntity<Map<String, Object>> getAll() {
        try {
            List<Map<String, Object>> result = new ArrayList<>();
            Set<Long> addedUserIds = new HashSet<>();

            // ── Step 1: Add manually registered technicians ───────────────────
            // These already have serviceTypes, experience, address, documents
            List<Technician> technicians = techRepo.findAll()
                    .stream()
                    .filter(t -> t.getStatus() == UserStatus.ACTIVE)
                    .collect(Collectors.toList());

            for (Technician tech : technicians) {
                result.add(techToMap(tech));
                if (tech.getUser() != null) {
                    addedUserIds.add(tech.getUser().getId());
                }
            }

            // ── Step 2: Add approved providers NOT already in technicians table ─
            // Use providerToMap() which fetches application data for full details
            List<User> approvedProviders = userRepo.findByRole(Role.ROLE_PROVIDER)
                    .stream()
                    .filter(u -> u.getStatus() == UserStatus.ACTIVE)
                    .filter(u -> !addedUserIds.contains(u.getId())) // no duplicates
                    .collect(Collectors.toList());

            for (User provider : approvedProviders) {
                result.add(providerToMap(provider)); // includes serviceTypes, docs ✅
            }

            return ResponseEntity.ok(ok(result));

        } catch (Exception e) {
            return ResponseEntity.status(500).body(err("Failed to load technicians: " + e.getMessage()));
        }
    }

    /**
     * GET /api/technicians/user/{userId}
     * Get technician record by their user account ID.
     * Used by Provider Dashboard to fetch own technician details.
     */
    @GetMapping("/user/{userId}")
    public ResponseEntity<Map<String, Object>> getByUserId(@PathVariable Long userId) {
        // Check technicians table first
        Optional<Technician> tech = techRepo.findAll().stream()
                .filter(t -> t.getUser() != null && t.getUser().getId().equals(userId))
                .findFirst();

        if (tech.isPresent()) {
            return ResponseEntity.ok(ok(techToMap(tech.get())));
        }

        // Check if it's an approved provider
        Optional<User> providerUser = userRepo.findById(userId);
        if (providerUser.isPresent() &&
                (providerUser.get().getRole() == Role.ROLE_PROVIDER ||
                        providerUser.get().getRole() == Role.ROLE_TECHNICIAN)) {
            return ResponseEntity.ok(ok(providerToMap(providerUser.get())));
        }

        return ResponseEntity.status(404).body(err("Technician not found for userId: " + userId));
    }

    /**
     * GET /api/technicians/{id}
     * Get a specific technician by their technician table ID or user ID.
     */
    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getById(@PathVariable Long id) {
        // 1. Check technicians table
        Optional<Technician> tech = techRepo.findById(id);
        if (tech.isPresent()) {
            return ResponseEntity.ok(ok(techToMap(tech.get())));
        }

        // 2. Check if it's a provider user ID
        Optional<User> providerUser = userRepo.findById(id);
        if (providerUser.isPresent() &&
                (providerUser.get().getRole() == Role.ROLE_PROVIDER ||
                        providerUser.get().getRole() == Role.ROLE_TECHNICIAN)) {
            return ResponseEntity.ok(ok(providerToMap(providerUser.get())));
        }

        return ResponseEntity.status(404).body(err("Technician not found: " + id));
    }

    /**
     * PUT /api/technicians/{id}
     * Admin updates technician details.
     */
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        try {
            Technician t = techRepo.findById(id)
                    .orElseThrow(() -> new RuntimeException("Technician not found: " + id));
            if (body.containsKey("status"))
                t.setStatus(UserStatus.valueOf(body.get("status").toUpperCase()));
            if (body.containsKey("name"))         t.setName(body.get("name"));
            if (body.containsKey("phone"))        t.setPhone(body.get("phone"));
            if (body.containsKey("address"))      t.setAddress(body.get("address"));
            if (body.containsKey("serviceTypes")) t.setServiceTypes(body.get("serviceTypes"));
            if (body.containsKey("experience"))   t.setExperience(body.get("experience"));
            return ResponseEntity.ok(ok(techToMap(techRepo.save(t))));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(err(e.getMessage()));
        }
    }

    /**
     * DELETE /api/technicians/{id}
     * Admin deletes a technician record.
     */
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        try {
            technicianService.deleteTechnician(id);
            return ResponseEntity.ok(Map.of("success", true, "message", "Technician deleted"));
        } catch (RuntimeException e) {
            String message = e.getMessage() != null ? e.getMessage() : "Failed to delete technician";
            if (message.startsWith("Technician not found")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(err(message));
            }
            return ResponseEntity.status(HttpStatus.CONFLICT).body(err(message));
        }
    }
}