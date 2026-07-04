package com.sewasathi.project.controller;

import com.sewasathi.project.dto.LoginRequest;
import com.sewasathi.project.dto.RegisterRequest;
import com.sewasathi.project.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    private Map<String, Object> ok(Object data) {
        Map<String, Object> m = new HashMap<>();
        m.put("success", true);
        m.put("data", data);
        return m;
    }

    private Map<String, Object> err(String msg) {
        Map<String, Object> m = new HashMap<>();
        m.put("success", false);
        m.put("error", msg);
        return m;
    }

    /** Verify email after registration */
    @GetMapping("/verify")
    public ResponseEntity<?> verify(@RequestParam String token) {
        try {
            String msg = authService.verifyUser(token);
            return ResponseEntity.ok("<html><body style='font-family:sans-serif;text-align:center;padding:60px'>"
                    + "<h2 style='color:#27ae60'>✅ Email Verified!</h2>"
                    + "<p>" + msg + "</p>"
                    + "<a href='http://localhost:5173/login' style='background:#27ae60;color:white;padding:12px 24px;border-radius:6px;text-decoration:none'>Go to Login</a>"
                    + "</body></html>");
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("<html><body style='font-family:sans-serif;text-align:center;padding:60px'>"
                    + "<h2 style='color:#e74c3c'>❌ Verification Failed</h2>"
                    + "<p>" + e.getMessage() + "</p></body></html>");
        }
    }

    /** Register new user — sends verification email */
    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@RequestBody RegisterRequest req) {
        try {
            return ResponseEntity.ok(ok(authService.register(req)));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(err(e.getMessage()));
        }
    }

    /**
     * Login — always HTTP 200 so Axios never throws.
     * Frontend checks the "success" field.
     */
    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody LoginRequest req) {
        try {
            return ResponseEntity.ok(ok(authService.login(req)));
        } catch (RuntimeException e) {
            return ResponseEntity.ok(err(e.getMessage()));
        }
    }

}