package com.sewasathi.project.controller;

import com.sewasathi.project.dto.AssignmentRequest;
import com.sewasathi.project.model.Assignment;
import com.sewasathi.project.service.AssignmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/assignment") // ✅ MATCH POSTMAN (singular)
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
@RequiredArgsConstructor
public class AssignmentController {

    private final AssignmentService assignmentService;

    // ✅ RESPONSE FORMAT
    private Map<String, Object> ok(Object data) {
        return Map.of("success", true, "data", data);
    }

    private Map<String, Object> err(String message) {
        return Map.of("success", false, "error", message);
    }

    // ✅ MAP ENTITY → RESPONSE
    private Map<String, Object> toMap(Assignment a) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", a.getId());
        m.put("status", a.getStatus());
        m.put("bookingId", a.getBooking().getId());
        m.put("technicianId", a.getTechnician().getId());
        m.put("technicianName", a.getTechnician().getName());
        return m;
    }

    // ✅ 1. CREATE ASSIGNMENT
    @PostMapping
    public ResponseEntity<Map<String, Object>> create(@RequestBody AssignmentRequest request) {
        try {
            Assignment assignment = assignmentService.createAssignment(request);
            return ResponseEntity.ok(ok(toMap(assignment)));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(err(e.getMessage()));
        }
    }

    // ✅ 2. GET ALL
    @GetMapping
    public ResponseEntity<Map<String, Object>> getAll() {
        List<Map<String, Object>> list = assignmentService.getAllAssignments()
                .stream()
                .map(this::toMap)
                .toList();

        return ResponseEntity.ok(ok(list));
    }

    // ✅ 3. GET BY ID
    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getById(@PathVariable Long id) {
        try {
            Assignment a = assignmentService.getAssignmentById(id);
            return ResponseEntity.ok(ok(toMap(a)));
        } catch (Exception e) {
            return ResponseEntity.status(404).body(err(e.getMessage()));
        }
    }

    // ✅ 4. GET BY TECHNICIAN
    @GetMapping("/technician/{techId}")
    public ResponseEntity<Map<String, Object>> getByTechnician(@PathVariable Long techId) {

        List<Map<String, Object>> list = assignmentService.getAssignmentsByTechnician(techId)
                .stream()
                .map(this::toMap)
                .toList();

        return ResponseEntity.ok(ok(list));
    }

    // ✅ 5. UPDATE
    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(
            @PathVariable Long id,
            @RequestBody AssignmentRequest request) {

        try {
            Assignment updated = assignmentService.updateAssignment(id, request);
            return ResponseEntity.ok(ok(toMap(updated)));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(err(e.getMessage()));
        }
    }

    // ✅ 6. DELETE
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        try {
            assignmentService.deleteAssignment(id);
            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Deleted successfully"
            ));
        } catch (Exception e) {
            return ResponseEntity.status(404).body(err(e.getMessage()));
        }
    }
}