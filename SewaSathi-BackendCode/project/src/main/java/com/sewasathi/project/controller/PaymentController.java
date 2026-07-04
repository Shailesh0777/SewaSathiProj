package com.sewasathi.project.controller;

import com.sewasathi.project.model.Payment;
import com.sewasathi.project.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
public class PaymentController {

    private final PaymentService paymentService;

    private Map<String, Object> ok(Object data) {
        Map<String, Object> m = new HashMap<>();
        m.put("success", true);
        m.put("data", data);
        return m;
    }

    private Map<String, Object> err(String msg) {
        Map<String, Object> m = new HashMap<>();
        m.put("success", false);
        m.put("error", msg);
        return m;
    }

    // ── POST /api/payments/create  (matches your Postman)
    @PostMapping("/create")
    public ResponseEntity<Map<String, Object>> create(@RequestBody Map<String, Object> body) {
        try {
            Long bookingId = Long.valueOf(body.get("bookingId").toString());
            String method  = body.get("paymentMethod").toString().toUpperCase();
            Payment payment = paymentService.initiatePayment(bookingId, method);
            return ResponseEntity.ok(ok(paymentToMap(payment)));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(err(e.getMessage()));
        }
    }

    // ── POST /api/payments/initiate  (kept for frontend compatibility)
    @PostMapping("/initiate")
    public ResponseEntity<Map<String, Object>> initiate(@RequestBody Map<String, Object> body) {
        return create(body); // delegates to same logic
    }

    // ── GET /api/payments/{id}
    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getById(@PathVariable Long id) {
        try {
            Payment payment = paymentService.getPaymentById(id);
            return ResponseEntity.ok(ok(paymentToMap(payment)));
        } catch (Exception e) {
            return ResponseEntity.status(404).body(err(e.getMessage()));
        }
    }

    // ── GET /api/payments
    @GetMapping
    public ResponseEntity<Map<String, Object>> getAll() {
        try {
            var list = paymentService.getAllPayments()
                    .stream().map(this::paymentToMap).toList();
            return ResponseEntity.ok(ok(list));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(err(e.getMessage()));
        }
    }

    // ── POST /api/payments/{id}/refund  (matches your Postman)
    @PostMapping("/{id}/refund")
    public ResponseEntity<Map<String, Object>> refund(@PathVariable Long id) {
        try {
            boolean refunded = paymentService.refundPayment(id);
            if (refunded) return ResponseEntity.ok(ok("Refund successful"));
            return ResponseEntity.badRequest().body(err("Refund failed or payment not eligible"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(err(e.getMessage()));
        }
    }

    // ── Helper: Payment → Map
    private Map<String, Object> paymentToMap(Payment p) {
        Map<String, Object> m = new HashMap<>();
        m.put("id",            p.getId());
        m.put("amount",        p.getAmount());
        m.put("paymentMethod", p.getPaymentMethod());
        m.put("paymentRefId",  p.getPaymentRefId() != null ? p.getPaymentRefId() : "");
        m.put("status",        p.getStatus());
        m.put("bookingId",     p.getBooking() != null ? p.getBooking().getId() : null);
        return m;
    }
}