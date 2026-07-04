package com.sewasathi.project.service;

import com.sewasathi.project.model.Booking;
import com.sewasathi.project.model.Payment;
import com.sewasathi.project.repository.BookingRepository;
import com.sewasathi.project.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final BookingRepository bookingRepository;

    // ── Initiate / Create ─────────────────────────────────────────────────────
    public Payment initiatePayment(Long bookingId, String method) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found: " + bookingId));

        // If payment already exists return it (idempotent)
        return paymentRepository.findByBookingId(bookingId).orElseGet(() -> {
            Payment payment = Payment.builder()
                    .booking(booking)
                    .amount(booking.getAmount())
                    .paymentMethod(method)
                    .status("PENDING")
                    .build();
            return paymentRepository.save(payment);
        });
    }

    // ── Get by booking ────────────────────────────────────────────────────────
    public Payment getPaymentByBookingId(Long bookingId) {
        return paymentRepository.findByBookingId(bookingId)
                .orElseThrow(() -> new RuntimeException("Payment not found for booking: " + bookingId));
    }

    // ── Get by payment ID ─────────────────────────────────────────────────────
    public Payment getPaymentById(Long paymentId) {
        return paymentRepository.findById(paymentId)
                .orElseThrow(() -> new RuntimeException("Payment not found: " + paymentId));
    }

    // ── Get all ───────────────────────────────────────────────────────────────
    public List<Payment> getAllPayments() {
        return paymentRepository.findAll();
    }

    // ── Mark success ──────────────────────────────────────────────────────────
    public Payment markPaymentSuccess(Long paymentId, String refId) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new RuntimeException("Payment not found: " + paymentId));

        payment.setStatus("SUCCESS");
        payment.setPaymentRefId(refId);

        Booking booking = payment.getBooking();
        booking.setStatus("CONFIRMED");
        bookingRepository.save(booking);

        return paymentRepository.save(payment);
    }

    // ── Mark failed ───────────────────────────────────────────────────────────
    public void markPaymentFailed(Long bookingId) {
        paymentRepository.findByBookingId(bookingId).ifPresent(payment -> {
            payment.setStatus("FAILED");
            paymentRepository.save(payment);
        });
    }

    // ── Refund ────────────────────────────────────────────────────────────────
    public boolean refundPayment(Long paymentId) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new RuntimeException("Payment not found: " + paymentId));

        if (!"SUCCESS".equals(payment.getStatus())) return false;

        payment.setStatus("REFUNDED");
        if (payment.getBooking() != null) {
            payment.getBooking().setStatus("CANCELLED");
            bookingRepository.save(payment.getBooking());
        }
        paymentRepository.save(payment);
        return true;
    }
}