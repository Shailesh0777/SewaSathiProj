package com.sewasathi.project.service;

import com.sewasathi.project.config.EmailConfig;
import com.sewasathi.project.dto.ProfessionalApplicationRequest;
import com.sewasathi.project.dto.ProfessionalApplicationResponse;
import com.sewasathi.project.model.*;
import com.sewasathi.project.repository.ProfessionalApplicationRepository;
import com.sewasathi.project.repository.TechnicianRepository;
import com.sewasathi.project.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ApplicationService {

    private static final Logger log = LoggerFactory.getLogger(ApplicationService.class);

    private final ProfessionalApplicationRepository repo;
    private final UserRepository userRepo;
    private final TechnicianRepository technicianRepo;
    private final EmailConfig emailConfig;

    // ── Submit Application ──────────────────────────────────────────────────
    @Transactional
    public ProfessionalApplicationResponse submitApplication(Long userId,
                                                             ProfessionalApplicationRequest req) {
        User user = userRepo.findById(userId)
                .orElseThrow(() -> new RuntimeException("USER_NOT_FOUND"));

        if (repo.existsByUserAndStatus(user, ApplicationStatus.PENDING))
            throw new RuntimeException("You already have a pending application.");
        if (repo.existsByUserAndStatus(user, ApplicationStatus.APPROVED))
            throw new RuntimeException("Your application has already been approved.");

        ProfessionalApplication app = ProfessionalApplication.builder()
                .user(user)
                .fullName(req.getFullName())
                .email(req.getEmail())
                .phone(req.getPhone())
                .serviceTypes(req.getServiceTypes())
                .experience(req.getExperience())
                .address(req.getAddress())
                .panCardImage(req.getPanCardImage())
                .citizenshipImage1(req.getCitizenshipImage1())
                .citizenshipImage2(req.getCitizenshipImage2())
                .status(ApplicationStatus.PENDING)
                .build();

        repo.save(app);
        log.info("Application {} submitted for user {}", app.getId(), userId);
        return toDto(app);
    }

    // ── Get all ──────────────────────────────────────────────────────────────
    public List<ProfessionalApplicationResponse> getAllApplications() {
        return repo.findAllByOrderBySubmittedDateDesc()
                .stream().map(this::toDto).collect(Collectors.toList());
    }

    // ── Get by status ────────────────────────────────────────────────────────
    public List<ProfessionalApplicationResponse> getApplicationsByStatus(ApplicationStatus status) {
        return repo.findByStatusOrderBySubmittedDateDesc(status)
                .stream().map(this::toDto).collect(Collectors.toList());
    }

    // ── Get by ID ────────────────────────────────────────────────────────────
    public ProfessionalApplicationResponse getApplicationById(Long id) {
        return toDto(repo.findById(id)
                .orElseThrow(() -> new RuntimeException("APPLICATION_NOT_FOUND")));
    }

    // ── Get by user ──────────────────────────────────────────────────────────
    public ProfessionalApplicationResponse getUserApplication(Long userId) {
        User user = userRepo.findById(userId)
                .orElseThrow(() -> new RuntimeException("USER_NOT_FOUND"));
        ProfessionalApplication app = repo.findByUser(user)
                .orElseThrow(() -> new RuntimeException("APPLICATION_NOT_FOUND"));
        return toDto(app);
    }

    // ── Approve Application & Sync Technician ────────────────────────────────
    @Transactional
    public ProfessionalApplicationResponse approveApplication(Long id, String adminNotes) {
        ProfessionalApplication app = repo.findById(id)
                .orElseThrow(() -> new RuntimeException("APPLICATION_NOT_FOUND"));

        if (app.getStatus() == ApplicationStatus.APPROVED)
            throw new RuntimeException("APPLICATION_ALREADY_APPROVED");

        // 1. Update Application Status
        app.setStatus(ApplicationStatus.APPROVED);
        app.setReviewedDate(LocalDateTime.now());
        repo.save(app);

        // 2. Upgrade User Role
        User user = app.getUser();
        user.setRole(Role.ROLE_PROVIDER);
        user.setStatus(UserStatus.ACTIVE);
        userRepo.save(user);

        log.info("Application {} approved — user {} promoted to PROVIDER", id, user.getId());

        // 3. Sync Technician Table
        // Find existing technician by user or create a new one
        Technician technician = technicianRepo.findByUser(user)
                .orElseGet(() -> Technician.builder().user(user).build());

        // Update all technician fields from the approved application
        technician.setName(app.getFullName());
        technician.setEmail(app.getEmail());
        technician.setPhone(app.getPhone());
        technician.setStatus(UserStatus.ACTIVE);
        technician.setServiceTypes(app.getServiceTypes() != null ? app.getServiceTypes() : "");
        technician.setExperience(app.getExperience() != null ? app.getExperience() : "");
        technician.setAddress(app.getAddress() != null ? app.getAddress() : "");

        // Map Citizenship Images (Front & Back) and PAN
        technician.setCitizenshipImage(app.getCitizenshipImage1() != null ? app.getCitizenshipImage1() : "");
        technician.setCitizenshipBack(app.getCitizenshipImage2() != null ? app.getCitizenshipImage2() : "");
        technician.setPanImage(app.getPanCardImage() != null ? app.getPanCardImage() : "");

        technicianRepo.save(technician);
        log.info("Technician record synced for user {} with address: {}", user.getId(), app.getAddress());

        // 4. Send Email Notification
        try {
            emailConfig.sendMail(
                    app.getEmail(),
                    "🎉 SewaSathi Application Approved",
                    "Hi " + app.getFullName() + ",\n\n"
                            + "Congratulations! Your professional application on SewaSathi has been approved.\n\n"
                            + "You can now log in and access the Provider Dashboard.\n\n"
                            + "Services approved: " + app.getServiceTypes() + "\n\n"
                            + "— SewaSathi Team"
            );
        } catch (Exception e) {
            log.warn("Approval email failed (non-critical): {}", e.getMessage());
        }

        return toDto(app);
    }

    // ── Reject ────────────────────────────────────────────────────────────────
    @Transactional
    public ProfessionalApplicationResponse rejectApplication(Long id, String reason) {
        ProfessionalApplication app = repo.findById(id)
                .orElseThrow(() -> new RuntimeException("APPLICATION_NOT_FOUND"));

        if (app.getStatus() == ApplicationStatus.REJECTED)
            throw new RuntimeException("APPLICATION_ALREADY_REJECTED");

        app.setStatus(ApplicationStatus.REJECTED);
        app.setRejectionReason(reason);
        app.setReviewedDate(LocalDateTime.now());
        repo.save(app);

        log.info("Application {} rejected", id);

        try {
            emailConfig.sendMail(
                    app.getEmail(),
                    "SewaSathi Application Update",
                    "Hi " + app.getFullName() + ",\n\n"
                            + "We regret to inform you that your application has not been approved.\n\n"
                            + "Reason: " + reason + "\n\n"
                            + "You are welcome to re-apply after addressing the issue.\n\n"
                            + "— SewaSathi Team"
            );
        } catch (Exception e) {
            log.warn("Rejection email failed (non-critical): {}", e.getMessage());
        }

        return toDto(app);
    }

    // ── Delete ────────────────────────────────────────────────────────────────
    @Transactional
    public void deleteApplication(Long id) {
        if (!repo.existsById(id)) throw new RuntimeException("APPLICATION_NOT_FOUND");
        repo.deleteById(id);
    }

    // ── DTO mapper ────────────────────────────────────────────────────────────
    private ProfessionalApplicationResponse toDto(ProfessionalApplication a) {
        User u = a.getUser();
        return ProfessionalApplicationResponse.builder()
                .id(a.getId())
                .userId(u.getId())
                .fullName(a.getFullName())
                .email(a.getEmail())
                .phone(a.getPhone())
                .serviceTypes(a.getServiceTypes())
                .experience(a.getExperience())
                .address(a.getAddress())
                .panCardImage(a.getPanCardImage())
                .citizenshipImage1(a.getCitizenshipImage1())
                .citizenshipImage2(a.getCitizenshipImage2())
                .status(a.getStatus().name())
                .submittedDate(a.getSubmittedDate())
                .reviewedDate(a.getReviewedDate())
                .rejectionReason(a.getRejectionReason())
                .user(ProfessionalApplicationResponse.UserDto.builder()
                        .id(u.getId())
                        .username(u.getUsername())
                        .fullName(u.getFullName())
                        .email(u.getEmail())
                        .phone(u.getPhone())
                        .address(u.getAddress())
                        .role(u.getRole().name())
                        .status(u.getStatus().name())
                        .build())
                .build();
    }
}