package com.sewasathi.project.controller;

import com.sewasathi.project.dto.ProfessionalApplicationRequest;
import com.sewasathi.project.dto.ProfessionalApplicationResponse;
import com.sewasathi.project.model.ApplicationStatus;
import com.sewasathi.project.service.ApplicationService;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/applications")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
@RequiredArgsConstructor
public class ApplicationController {

    private static final Logger log = LoggerFactory.getLogger(ApplicationController.class);
    private final ApplicationService applicationService;

    // ── helpers ───────────────────────────────────────────────────────────────
    private <T> Map<String, Object> ok(T data) {
        Map<String, Object> m = new HashMap<>(); m.put("success", true); m.put("data", data); return m;
    }
    private Map<String, Object> err(String msg) {
        Map<String, Object> m = new HashMap<>(); m.put("success", false); m.put("error", msg); return m;
    }

    // ── Submit (authenticated user) ───────────────────────────────────────────
    @PostMapping("/submit")
    public ResponseEntity<Map<String, Object>> submit(
            @RequestParam Long userId,
            @RequestBody ProfessionalApplicationRequest req) {
        log.info("POST /applications/submit userId={}", userId);
        try {
            return ResponseEntity.ok(ok(applicationService.submitApplication(userId, req)));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(err(e.getMessage()));
        }
    }

    // ── Get all (admin) ───────────────────────────────────────────────────────
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/all")
    public ResponseEntity<Map<String, Object>> getAll() {
        try {
            List<ProfessionalApplicationResponse> list = applicationService.getAllApplications();
            return ResponseEntity.ok(ok(list));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(err(e.getMessage()));
        }
    }

    // ── Get by status (admin) ─────────────────────────────────────────────────
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/status/{status}")
    public ResponseEntity<Map<String, Object>> getByStatus(@PathVariable String status) {
        try {
            ApplicationStatus s = ApplicationStatus.valueOf(status.toUpperCase());
            return ResponseEntity.ok(ok(applicationService.getApplicationsByStatus(s)));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(err("Invalid status: " + status));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(err(e.getMessage()));
        }
    }

    // ── Get by ID ─────────────────────────────────────────────────────────────
    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getById(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(ok(applicationService.getApplicationById(id)));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(err(e.getMessage()));
        }
    }

    // ── Get by user (authenticated) ───────────────────────────────────────────
    @GetMapping("/user/{userId}")
    public ResponseEntity<Map<String, Object>> getByUser(@PathVariable Long userId) {
        try {
            return ResponseEntity.ok(ok(applicationService.getUserApplication(userId)));
        } catch (RuntimeException e) {
            if (e.getMessage().contains("NOT_FOUND"))
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(err(e.getMessage()));
            return ResponseEntity.badRequest().body(err(e.getMessage()));
        }
    }

    // ── Approve (admin) ───────────────────────────────────────────────────────
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}/approve")
    public ResponseEntity<Map<String, Object>> approve(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body) {
        try {
            String notes = body != null ? body.getOrDefault("adminNotes", "") : "";
            return ResponseEntity.ok(ok(applicationService.approveApplication(id, notes)));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(err(e.getMessage()));
        }
    }

    // ── Reject (admin) ────────────────────────────────────────────────────────
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}/reject")
    public ResponseEntity<Map<String, Object>> reject(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        String reason = body.getOrDefault("rejectionReason", "").trim();
        if (reason.isEmpty())
            return ResponseEntity.badRequest().body(err("Rejection reason is required"));
        try {
            return ResponseEntity.ok(ok(applicationService.rejectApplication(id, reason)));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(err(e.getMessage()));
        }
    }

    // ── Delete (admin) ────────────────────────────────────────────────────────
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        try {
            applicationService.deleteApplication(id);
            Map<String, Object> m = new HashMap<>(); m.put("success", true); m.put("message", "Deleted"); return ResponseEntity.ok(m);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(err(e.getMessage()));
        }
    }
}