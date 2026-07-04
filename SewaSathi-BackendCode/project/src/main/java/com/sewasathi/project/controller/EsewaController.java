package com.sewasathi.project.controller;

import com.sewasathi.project.dto.EsewaVerifyRequest;
import com.sewasathi.project.model.Payment;
import com.sewasathi.project.service.EsewaService;
import com.sewasathi.project.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/esewa")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class EsewaController {

    private final EsewaService esewaService;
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
    public ResponseEntity<Map<String, Object>> verify(@RequestBody EsewaVerifyRequest request) {
        try {
            boolean verified = esewaService.verify(request.getRefId(), request.getAmount());

            if (!verified) {
                paymentService.markPaymentFailed(request.getBookingId());
                return ResponseEntity.badRequest().body(err("Esewa verification failed"));
            }

            Payment payment = paymentService.getPaymentByBookingId(request.getBookingId());
            Payment updated = paymentService.markPaymentSuccess(payment.getId(), request.getRefId());

            return ResponseEntity.ok(ok(updated));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(err(e.getMessage()));
        }
    }

    @PostMapping("/refund/{paymentId}")
    public ResponseEntity<Map<String, Object>> refundPayment(@PathVariable Long paymentId) {
        try {
            boolean refunded = paymentService.refundPayment(paymentId);

            if (refunded) {
                return ResponseEntity.ok(ok("Esewa payment refunded successfully"));
            }

            return ResponseEntity.badRequest().body(err("Esewa refund failed or not refundable"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(err(e.getMessage()));
        }
    }
}
