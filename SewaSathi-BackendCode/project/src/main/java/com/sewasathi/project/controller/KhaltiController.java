package com.sewasathi.project.controller;

import com.sewasathi.project.dto.KhaltiVerifyRequest;
import com.sewasathi.project.model.Payment;
import com.sewasathi.project.service.KhaltiService;
import com.sewasathi.project.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/khalti")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class KhaltiController {

    private final KhaltiService khaltiService;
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

    @PostMapping("/verify")
    public ResponseEntity<Map<String, Object>> verify(@RequestBody KhaltiVerifyRequest request) {
        try {
            boolean verified = khaltiService.verify(request.getToken(), request.getAmount());

            if (!verified) {
                paymentService.markPaymentFailed(request.getBookingId());
                return ResponseEntity.badRequest().body(err("Khalti verification failed"));
            }

            Payment payment = paymentService.getPaymentByBookingId(request.getBookingId());
            Payment updated = paymentService.markPaymentSuccess(payment.getId(), request.getToken());

            return ResponseEntity.ok(ok(updated));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(err(e.getMessage()));
        }
    }
}
