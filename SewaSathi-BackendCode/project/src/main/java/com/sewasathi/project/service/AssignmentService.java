package com.sewasathi.project.service;

import com.sewasathi.project.dto.AssignmentRequest;
import com.sewasathi.project.model.Assignment;
import com.sewasathi.project.model.Booking;
import com.sewasathi.project.model.Technician;
import com.sewasathi.project.repository.AssignmentRepository;
import com.sewasathi.project.repository.BookingRepository;
import com.sewasathi.project.repository.TechnicianRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AssignmentService {

    private final AssignmentRepository assignmentRepository;
    private final BookingRepository bookingRepository;
    private final TechnicianRepository technicianRepository;

    // CREATE
    public Assignment createAssignment(AssignmentRequest request) {
        Booking booking = bookingRepository.findById(request.getBookingId())
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        Technician technician = technicianRepository.findById(request.getTechnicianId())
                .orElseThrow(() -> new RuntimeException("Technician not found"));

        Assignment assignment = new Assignment();
        assignment.setBooking(booking);
        assignment.setTechnician(technician);
        assignment.setStatus(request.getStatus());

        return assignmentRepository.save(assignment);
    }

    // GET all
    public List<Assignment> getAllAssignments() {
        return assignmentRepository.findAll();
    }

    // GET by ID
    public Assignment getAssignmentById(Long id) {
        return assignmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Assignment not found"));
    }

    // GET by Technician
    public List<Assignment> getAssignmentsByTechnician(Long technicianId) {
        return assignmentRepository.findByTechnicianId(technicianId);
    }

    // UPDATE
    public Assignment updateAssignment(Long id, AssignmentRequest request) {
        Assignment assignment = getAssignmentById(id);

        Booking booking = bookingRepository.findById(request.getBookingId())
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        Technician technician = technicianRepository.findById(request.getTechnicianId())
                .orElseThrow(() -> new RuntimeException("Technician not found"));

        assignment.setBooking(booking);
        assignment.setTechnician(technician);
        assignment.setStatus(request.getStatus());

        return assignmentRepository.save(assignment);
    }

    // DELETE
    public void deleteAssignment(Long id) {
        if (!assignmentRepository.existsById(id)) {
            throw new RuntimeException("Assignment not found");
        }
        assignmentRepository.deleteById(id);
    }
}