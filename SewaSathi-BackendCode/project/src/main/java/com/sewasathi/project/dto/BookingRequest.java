
package com.sewasathi.project.dto;

import java.time.LocalDate;
import java.time.LocalTime;

public record BookingRequest(
        Long serviceId,
        LocalDate bookingDate,
        LocalTime bookingTime,
        String address,
        String notes
) {}