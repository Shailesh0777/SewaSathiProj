package com.sewasathi.project.controller;

import com.sewasathi.project.dto.RateForServiceRequest;
import com.sewasathi.project.service.RateForServiceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/rates")
@RequiredArgsConstructor
public class RateForServiceController {

    private final RateForServiceService rateForServiceService;

    @PostMapping("/technician/{technicianId}/service-rate")
    public ResponseEntity<?> addRate(
            @PathVariable Long technicianId,
            @RequestBody RateForServiceRequest request) {

        return ResponseEntity.ok(rateForServiceService.addRate(technicianId, request));
    }

    @GetMapping("/technician/{technicianId}/service-rates")
    public ResponseEntity<?> getRates(@PathVariable Long technicianId) {
        return ResponseEntity.ok(rateForServiceService.getRates(technicianId));
    }
}