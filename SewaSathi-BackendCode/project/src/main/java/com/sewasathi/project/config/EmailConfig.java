package com.sewasathi.project.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Component;

/**
 * EmailConfig — sends real emails to the actual recipient address.
 * SMTP settings are loaded from application.properties (spring.mail.*).
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class EmailConfig {

    private final JavaMailSender mailSender;

    /**
     * Send a plain-text email to the real recipient.
     *
     * @param to      The real destination email address (e.g. john@gmail.com)
     * @param subject Email subject
     * @param body    Plain-text body
     */
    public void sendMail(String to, String subject, String body) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom("sewasathi.noreply@gmail.com");
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body);
            mailSender.send(message);
            log.info("✅ Email sent successfully to: {}", to);
        } catch (Exception e) {
            // Log but NEVER block the calling operation
            log.error("❌ Email to {} failed: {}", to, e.getMessage());
        }
    }
}