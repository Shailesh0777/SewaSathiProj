package com.sewasathi.project.service;

import com.sewasathi.project.model.Booking;
import com.sewasathi.project.model.User;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class SmsService {

    public void sendBookingSms(User customer, Booking booking) {
        log.info("SMS sent to: {} for booking: {}", customer.getPhone(), booking.getId());
    }
}
