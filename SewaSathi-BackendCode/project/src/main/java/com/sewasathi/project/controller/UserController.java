package com.sewasathi.project.controller;

import com.sewasathi.project.model.User;
import com.sewasathi.project.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepo;

    private Map<String, Object> ok(Object d)  { return Map.of("success", true,  "data", d); }
    private Map<String, Object> err(String m) { return Map.of("success", false, "error", m); }

    private Map<String, Object> toMap(User u) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id",       u.getId());
        m.put("username", u.getUsername());
        m.put("fullName", u.getFullName());
        m.put("email",    u.getEmail());
        m.put("phone",    u.getPhone()   != null ? u.getPhone()   : "");
        m.put("address",  u.getAddress() != null ? u.getAddress() : "");
        m.put("role",     u.getRole().name());
        m.put("status",   u.getStatus().name());
        return m;
    }



    /** Admin — get all users */
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/admin/all")
    public ResponseEntity<Map<String, Object>> getAllUsers() {
        List<Map<String, Object>> list = userRepo.findAll()
                .stream().map(this::toMap).collect(Collectors.toList());
        return ResponseEntity.ok(ok(list));
    }

    /** Admin — delete a user */
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteUser(@PathVariable Long id) {
        if (!userRepo.existsById(id))
            return ResponseEntity.status(404).body(err("User not found"));
        userRepo.deleteById(id);
        Map<String, Object> m = new HashMap<>();
        m.put("success", true); m.put("message", "User deleted");
        return ResponseEntity.ok(m);
    }

    /** Get user by ID */
    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getById(@PathVariable Long id) {
        return userRepo.findById(id)
                .map(u -> ResponseEntity.ok(ok(toMap(u))))
                .orElse(ResponseEntity.status(404).body(err("User not found")));
    }

    /** Update own profile */
    @PutMapping("/profile")
    public ResponseEntity<Map<String, Object>> updateProfile(
            @RequestBody Map<String, String> body,
            Authentication auth) {
        try {
            User u = userRepo.findByUsername(auth.getName())
                    .orElseThrow(() -> new RuntimeException("User not found"));
            if (body.containsKey("fullName") && !body.get("fullName").isBlank())
                u.setFullName(body.get("fullName"));
            if (body.containsKey("phone"))   u.setPhone(body.get("phone"));
            if (body.containsKey("address")) u.setAddress(body.get("address"));
            userRepo.save(u);
            return ResponseEntity.ok(ok(toMap(u)));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(err(e.getMessage()));
        }
    }

    /** Get own profile */
    @GetMapping("/me")
    public ResponseEntity<Map<String, Object>> me(Authentication auth) {
        try {
            User u = userRepo.findByUsername(auth.getName())
                    .orElseThrow(() -> new RuntimeException("User not found"));
            return ResponseEntity.ok(ok(toMap(u)));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(err(e.getMessage()));
        }
    }
}