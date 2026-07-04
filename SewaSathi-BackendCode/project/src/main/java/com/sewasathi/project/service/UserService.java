package com.sewasathi.project.service;

import com.sewasathi.project.dto.TechnicianRegisterRequest;
import com.sewasathi.project.model.*;
import com.sewasathi.project.repository.TechnicianRepository;
import com.sewasathi.project.repository.UserRepository;
import com.sewasathi.project.util.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final TechnicianRepository technicianRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;

    /**
     * --------------------- REGISTER TECHNICIAN ---------------------
     **/
    public ApiResponse<User> registerTechnician(TechnicianRegisterRequest request) {

        // 1️⃣ Check if email exists
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            return new ApiResponse<>("Email already exists", null, false);
        }

        // 2️⃣ Create User entity
        User user = User.builder()
                .username(request.getEmail())
                .fullName(request.getFullName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .phone(request.getPhone())
                .address(request.getAddress())
                .role(Role.ROLE_TECHNICIAN)
                .status(UserStatus.NOT_ACTIVE)
                .build();

        // 3️⃣ Generate verification token
        String token = UUID.randomUUID().toString();
        user.setVerificationToken(token);
        user.setTokenExpiry(LocalDateTime.now().plusHours(24));

        // 4️⃣ Save User
        user = userRepository.save(user);

        // 5️⃣ Create Technician entity
        Technician technician = new Technician();
        technician.setUser(user);
        technician.setCitizenshipImage(request.getCitizenshipFrontImage());
        technician.setCitizenshipImage(request.getCitizenshipBackImage());
        technician.setPanImage(request.getPanImage());
        technician.setStatus(UserStatus.NOT_ACTIVE);
        technicianRepository.save(technician);

        // 6️⃣ Send verification email
        String verificationLink = "http://localhost:8080/api/users/verify?token=" + token;
        emailService.sendEmail(
                request.getEmail(),
                "Verify Email - Sewa Sathi",
                "Hello " + request.getFullName() + ",\n\n" +
                        "Please verify your account by clicking the link below:\n" +
                        verificationLink + "\n\n" +
                        "SewaSathi Team"
        );

        return new ApiResponse<>("Technician registered! Verify email & wait for admin.", user, true);
    }

    /**
     * --------------------- VERIFY EMAIL ---------------------
     **/
    public ApiResponse<User> verifyUser(String token) {

        User user = userRepository.findByVerificationToken(token)
                .orElse(null);

        if (user == null) {
            return new ApiResponse<>("Invalid token", null, false);
        }

        if (user.getTokenExpiry().isBefore(LocalDateTime.now())) {
            return new ApiResponse<>("Token expired", null, false);
        }

        // Update user status to PENDING
        user.setStatus(UserStatus.PENDING);
        user.setVerificationToken(null);
        user.setTokenExpiry(null);

        userRepository.save(user);

        return new ApiResponse<>("Email verified! Waiting for admin approval.", user, true);
    }

    /**
     * --------------------- ADMIN APPROVE TECHNICIAN ---------------------
     **/
    public ApiResponse<User> approveTechnician(Long id, User adminUser) {
        // Check if logged-in user is admin
        if (adminUser.getRole() != Role.ROLE_ADMIN || adminUser.getStatus() != UserStatus.ACTIVE) {
            return new ApiResponse<>("Only active admins can approve technicians", null, false);
        }

        User user = userRepository.findById(id)
                .orElse(null);

        if (user == null) {
            return new ApiResponse<>("User not found", null, false);
        }

        if (user.getRole() != Role.ROLE_TECHNICIAN) {
            return new ApiResponse<>("Not a technician", null, false);
        }

        user.setStatus(UserStatus.ACTIVE);
        userRepository.save(user);

        return new ApiResponse<>("Technician approved!", user, true);
    }

    /**
     * <<<<<<< HEAD
     * --------------------- FIND USER BY USERNAME ---------------------
     **/
    public User findByUsername(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Admin user not found"));

    }
}