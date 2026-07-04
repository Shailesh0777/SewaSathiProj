package com.sewasathi.project.service;

import com.sewasathi.project.config.EmailConfig;
import com.sewasathi.project.dto.LoginRequest;
import com.sewasathi.project.dto.RegisterRequest;
import com.sewasathi.project.model.Role;
import com.sewasathi.project.model.User;
import com.sewasathi.project.model.UserStatus;
import com.sewasathi.project.repository.UserRepository;
import com.sewasathi.project.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final EmailConfig emailConfig;

    // ───────────────────────── REGISTER ─────────────────────────
    public Map<String, Object> register(RegisterRequest req) {

        if (userRepository.existsByEmail(req.getEmail()))
            throw new RuntimeException("An account with this email already exists.");

        if (userRepository.existsByUsername(req.getUsername()))
            throw new RuntimeException("That username is already taken.");

        // Generate verification token
        String verifyToken = UUID.randomUUID().toString();

        User user = User.builder()
                .username(req.getUsername())
                .fullName(req.getFullName())
                .email(req.getEmail())
                .password(passwordEncoder.encode(req.getPassword()))
                .phone(req.getPhone())
                .address(req.getAddress())
                .role(Role.ROLE_USER)
                .status(UserStatus.PENDING)
                .verificationToken(verifyToken)
                .build();

        userRepository.save(user);

        log.info("Registered user id={} email={}", user.getId(), user.getEmail());

        // Verification link
        String link = "http://localhost:8080/api/auth/verify?token=" + verifyToken;

        try {
            emailConfig.sendMail(
                    user.getEmail(),
                    "Verify Your SewaSathi Account",
                    "Hi " + user.getFullName() +
                            "\n\nPlease verify your account using the link below:\n" +
                            link +
                            "\n\nThank you!"
            );
        } catch (Exception e) {
            log.warn("Registration email failed: {}", e.getMessage());
        }

        Map<String, Object> resp = new HashMap<>();
        resp.put("id", user.getId());
        resp.put("username", user.getUsername());
        resp.put("email", user.getEmail());
        resp.put("status", user.getStatus().name());
        resp.put("message", "Registration successful! Please verify your email.");
        return resp;
    }

    // ───────────────────────── VERIFY EMAIL ─────────────────────────
    public String verifyUser(String token) {

        if (token == null || token.isBlank()) {
            throw new RuntimeException("Invalid verification request.");
        }

        User user = userRepository.findByVerificationToken(token)
                .orElseThrow(() -> new RuntimeException("Invalid or expired verification token."));

        if (user.getStatus() == UserStatus.ACTIVE) {
            return "Email already verified. You can login.";
        }

        user.setStatus(UserStatus.ACTIVE);
        user.setVerificationToken(null);
        userRepository.save(user);

        log.info("Email verified for {}", user.getEmail());

        return "Email verified successfully! You can now log in.";
    }

    // ───────────────────────── LOGIN ─────────────────────────
    public Map<String, Object> login(LoginRequest req) {

        String email = req.getEmail();
        if (email == null || email.isBlank())
            throw new RuntimeException("EMAIL_NOT_FOUND");

        User user = userRepository.findByEmail(email.trim())
                .orElseThrow(() -> new RuntimeException("EMAIL_NOT_FOUND"));

        if (!passwordEncoder.matches(req.getPassword(), user.getPassword()))
            throw new RuntimeException("INVALID_PASSWORD");

        if (user.getStatus() != UserStatus.ACTIVE)
            throw new RuntimeException("Please verify your email before logging in.");

        String token = jwtUtil.generateTokenWithRole(
                user.getUsername(),
                user.getRole().name()
        );

        log.info("{} logged in — email={}", user.getRole(), user.getEmail());

        Map<String, Object> resp = new HashMap<>();
        resp.put("token", token);
        resp.put("id", user.getId());
        resp.put("username", user.getUsername());
        resp.put("fullName", user.getFullName());
        resp.put("email", user.getEmail());
        resp.put("phone", user.getPhone() != null ? user.getPhone() : "");
        resp.put("address", user.getAddress() != null ? user.getAddress() : "");
        resp.put("role", user.getRole().name());
        resp.put("status", user.getStatus().name());

        return resp;
    }
}