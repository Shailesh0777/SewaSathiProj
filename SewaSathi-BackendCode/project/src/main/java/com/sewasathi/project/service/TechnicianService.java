package com.sewasathi.project.service;

import com.sewasathi.project.dto.TechnicianRegisterRequest;
import com.sewasathi.project.dto.TechnicianRequest;
import com.sewasathi.project.model.Role;
import com.sewasathi.project.model.Technician;
import com.sewasathi.project.model.User;
import com.sewasathi.project.model.UserStatus;
import com.sewasathi.project.repository.AssignmentRepository;
import com.sewasathi.project.repository.TechnicianRepository;
import com.sewasathi.project.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TechnicianService {

    private final TechnicianRepository technicianRepository;
    private final UserRepository userRepository;
    private final AssignmentRepository assignmentRepository;
    private final PasswordEncoder passwordEncoder;

    public List<Technician> getAllTechnicians() {
        return technicianRepository.findAll();
    }

    public Technician getTechnicianById(Long id) {
        return technicianRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Technician not found: " + id));
    }

    @Transactional
    public Technician registerTechnician(TechnicianRegisterRequest request) {

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already exists: " + request.getEmail());
        }

        String username = request.getEmail().split("@")[0];

        if (userRepository.existsByUsername(username)) {
            throw new RuntimeException("Username already exists: " + username);
        }

        User user = new User();
        user.setFullName(request.getFullName());
        user.setEmail(request.getEmail());
        user.setUsername(username);
        user.setPhone(request.getPhone());
        user.setAddress(request.getAddress());
        user.setRole(Role.ROLE_PROVIDER);
        user.setStatus(UserStatus.ACTIVE);
        user.setVerificationToken(null);
        user.setTokenExpiry(null);

        String rawPassword = request.getPassword();

        if (rawPassword == null || rawPassword.isBlank()) {
            throw new RuntimeException("Password is required");
        }

        user.setPassword(passwordEncoder.encode(rawPassword));

        User savedUser = userRepository.save(user);

        Technician technician = new Technician();
        technician.setUser(savedUser);
        technician.setName(request.getFullName());
        technician.setEmail(request.getEmail());
        technician.setPhone(request.getPhone());
        technician.setAddress(request.getAddress());
        technician.setServiceTypes(request.getServiceTypes());
        technician.setExperience(request.getExperience());
        technician.setCitizenshipImage(request.getCitizenshipFrontImage());
        technician.setCitizenshipImage(request.getCitizenshipBackImage());
        technician.setPanImage(request.getPanImage());
        technician.setStatus(UserStatus.ACTIVE);

        return technicianRepository.save(technician);
    }


    public Technician updateTechnician(Long id, TechnicianRequest request) {
        Technician technician = technicianRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Technician not found: " + id));

        technician.setName(request.getFullName());
        technician.setPhone(request.getPhone());

        if (request.getStatus() != null) {
            technician.setStatus(UserStatus.valueOf(request.getStatus().toUpperCase()));
        }

        return technicianRepository.save(technician);
    }

    public Technician updateTechnicianFromMap(Long id, String name, String phone, String status) {
        Technician technician = technicianRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Technician not found: " + id));

        if (name != null) {
            technician.setName(name);
        }

        if (phone != null) {
            technician.setPhone(phone);
        }

        if (status != null) {
            technician.setStatus(UserStatus.valueOf(status.toUpperCase()));
        }

        return technicianRepository.save(technician);
    }

    public void deleteTechnician(Long id) {
        if (!technicianRepository.existsById(id)) {
            throw new RuntimeException("Technician not found: " + id);
        }

        long linkedAssignments = assignmentRepository.countByTechnicianId(id);
        if (linkedAssignments > 0) {
            throw new RuntimeException(
                    "Cannot delete technician because " + linkedAssignments +
                            " assignment(s) still reference this technician. Remove or reassign those assignments first."
            );
        }

        technicianRepository.deleteById(id);
    }
}
