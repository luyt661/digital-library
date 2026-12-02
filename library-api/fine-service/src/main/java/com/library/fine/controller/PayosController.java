package com.library.fine.controller;

import com.fasterxml.jackson.databind.node.ObjectNode;
import com.library.fine.dto.PayosPaymentRequest;
import com.library.fine.dto.PayosPaymentResponse;
import com.library.fine.service.PayosService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/fines/payos")
@RequiredArgsConstructor
public class PayosController {

    private final PayosService payosService;

    @PostMapping("/pay")
    public ResponseEntity<PayosPaymentResponse> createPayment(@RequestBody PayosPaymentRequest request) throws Exception {
        return ResponseEntity.ok(payosService.createPaymentLink(request));
    }

    @PostMapping("/webhook")
    public ResponseEntity<String> handleWebhook(@RequestBody ObjectNode body) {
        payosService.handleWebhook(body);
        return ResponseEntity.ok("OK");
    }

    @PutMapping("/cancel/{orderCode}")
    public ResponseEntity<Void> cancelPayment(@PathVariable Long orderCode) {
        payosService.cancelPayment(orderCode);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/verify/{orderCode}")
    public ResponseEntity<Void> verifyPayment(@PathVariable Long orderCode) {
        payosService.verifyPayment(orderCode);
        return ResponseEntity.ok().build();
    }
}
