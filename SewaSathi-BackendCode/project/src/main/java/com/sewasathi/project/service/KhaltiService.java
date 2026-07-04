package com.sewasathi.project.service;

import org.springframework.stereotype.Service;

@Service
public class KhaltiService {

    public boolean verify(String token, Double amount) {
        System.out.println("Verifying Khalti payment: " + token + ", amount: " + amount);
        return true;
    }

    public boolean refund(String token, Double amount) {
        System.out.println("Refunding Khalti payment: " + token + ", amount: " + amount);
        return true;
    }
}