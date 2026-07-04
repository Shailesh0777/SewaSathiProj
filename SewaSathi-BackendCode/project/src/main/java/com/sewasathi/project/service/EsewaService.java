package com.sewasathi.project.service;

import org.springframework.stereotype.Service;

@Service
public class EsewaService {

    public boolean verify(String refId, Double amount) {
        // Mock verification (replace with real API integration)
        System.out.println("Verifying Esewa payment: " + refId + ", amount: " + amount);
        return true;
    }

    public boolean refund(String refId, Double amount) {
        System.out.println("Refunding Esewa payment: " + refId + ", amount: " + amount);
        return true;
    }
}