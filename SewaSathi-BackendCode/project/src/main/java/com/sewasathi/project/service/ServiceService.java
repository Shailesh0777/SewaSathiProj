package com.sewasathi.project.service;

import com.sewasathi.project.model.Sewa;
import com.sewasathi.project.repository.ServiceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ServiceService {

    private final ServiceRepository serviceRepository;

    public List<Sewa> getAllServices() {
        return serviceRepository.findAll();
    }

    public Sewa getServiceById(Long id) {
        return serviceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Service not found"));
    }

    public Sewa createService(Sewa sewa) {
        return serviceRepository.save(sewa);
    }

    public Sewa updateService(Long id, Sewa sewaDetails) {
        Sewa sewa = getServiceById(id);
        sewa.setName(sewaDetails.getName());
        sewa.setDescription(sewaDetails.getDescription());
        sewa.setPrice(sewaDetails.getPrice());
        sewa.setCategory(sewaDetails.getCategory());
        sewa.setImageUrl(sewaDetails.getImageUrl());
        return serviceRepository.save(sewa);
    }

    public void deleteService(Long id) {
        if (!serviceRepository.existsById(id)) {
            throw new RuntimeException("Service not found");
        }
        serviceRepository.deleteById(id);
    }
}