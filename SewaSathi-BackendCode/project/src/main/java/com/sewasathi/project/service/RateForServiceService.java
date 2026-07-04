package com.sewasathi.project.service;

import com.sewasathi.project.dto.RateForServiceRequest;
import com.sewasathi.project.model.RateForService;
import com.sewasathi.project.model.Technician;
import com.sewasathi.project.repository.RateForServiceRepository;
import com.sewasathi.project.repository.TechnicianRepository;
import com.sewasathi.project.util.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class RateForServiceService {

    private final RateForServiceRepository rateForServiceRepository;
    private final TechnicianRepository technicianRepository;

    public ApiResponse<?> addRate(Long technicianId, RateForServiceRequest request) {

        Technician technician = technicianRepository.findById(technicianId)
                .orElseThrow(() -> new RuntimeException("Technician not found"));

        RateForService rate = new RateForService();
        rate.setServiceName(request.getServiceName());
        rate.setRate(request.getRate());
        rate.setTechnician(technician);

        rateForServiceRepository.save(rate);

        return new ApiResponse<>(true, "Service rate added successfully", rate);
    }

    public ApiResponse<?> getRates(Long technicianId) {
        return new ApiResponse<>(
                true,
                "Rates fetched successfully",
                rateForServiceRepository.findByTechnicianId(technicianId)
        );
    }
}