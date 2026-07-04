package com.sewasathi.project.service;

import com.sewasathi.project.model.Booking;
import com.sewasathi.project.model.User;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class EmailService {

    public void sendWelcomeEmail(User user) {
        log.info("Welcome email sent to: {}", user.getEmail());
    }

    public void sendBookingConfirmation(User customer, Booking booking) {
        log.info("Booking confirmation sent to: {}", customer.getEmail());
    }

    public void sendPaymentConfirmation(User customer, Booking booking) {
        log.info("Payment confirmation sent to: {}", customer.getEmail());
    }

    // ✅ Add this method for email verification
    public void sendEmail(String to, String subject, String body) {
        // For now, we just log it. Later, you can integrate with JavaMailSender
        log.info("Sending email to: {}\nSubject: {}\nBody: {}", to, subject, body);
    }
}