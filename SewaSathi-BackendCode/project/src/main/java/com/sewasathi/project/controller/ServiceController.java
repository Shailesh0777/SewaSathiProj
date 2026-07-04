package com.sewasathi.project.controller;

import com.sewasathi.project.model.Sewa;
import com.sewasathi.project.service.ServiceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/services")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
@RequiredArgsConstructor
public class ServiceController {

    private final ServiceService service;

    private Map<String, Object> ok(Object d) {
        return Map.of("success", true, "data", d);
    }

    private Map<String, Object> err(String m) {
        return Map.of("success", false, "error", m);
    }

    // ✅ GET ALL SERVICES
    @GetMapping
    public ResponseEntity<Map<String, Object>> getAll() {
        return ResponseEntity.ok(ok(service.getAllServices()));
    }

    // ✅ GET BY ID
    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getById(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(ok(service.getServiceById(id)));
        } catch (Exception e) {
            return ResponseEntity.status(404).body(err("Service not found"));
        }
    }

    // ✅ CREATE
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public ResponseEntity<Map<String, Object>> create(@RequestBody Sewa sewa) {
        sewa.setActive(true);
        return ResponseEntity.ok(ok(service.createService(sewa)));
    }

    // ✅ UPDATE
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(@PathVariable Long id, @RequestBody Sewa body) {
        try {
            return ResponseEntity.ok(ok(service.updateService(id, body)));
        } catch (Exception e) {
            return ResponseEntity.status(404).body(err("Service not found"));
        }
    }

    // ✅ DELETE
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        try {
            service.deleteService(id);
            return ResponseEntity.ok(Map.of("success", true, "message", "Deleted"));
        } catch (Exception e) {
            return ResponseEntity.status(404).body(err("Not found"));
        }
    }
}