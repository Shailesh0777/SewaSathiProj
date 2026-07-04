
package com.sewasathi.project.controller;

import com.sewasathi.project.model.Sewa;
import com.sewasathi.project.service.ServiceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@CrossOrigin(origins = "*")
public class AdminController {

    private final ServiceService serviceService;

    @PostMapping("/services")
    public ResponseEntity<Sewa> addService(@RequestBody Sewa service) {
        return ResponseEntity.ok(serviceService.createService(service));
    }

    @PutMapping("/services/{id}")
    public ResponseEntity<Sewa> updateService(@PathVariable Long id, @RequestBody Sewa service) {
        return ResponseEntity.ok(serviceService.updateService(id, service));
    }

    @DeleteMapping("/services/{id}")
    public ResponseEntity<Void> deleteService(@PathVariable Long id) {
        serviceService.deleteService(id);
        return ResponseEntity.ok().build();
    }
}