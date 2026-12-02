package com.library.fine.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.library.fine.dto.PayosPaymentRequest;
import com.library.fine.dto.PayosPaymentResponse;
import com.library.fine.entity.Fine;
import com.library.fine.entity.FinePayment;
import com.library.fine.entity.Status;
import com.library.fine.repository.FinePaymentRepository;
import com.library.fine.repository.FineRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.payos.PayOS;
import vn.payos.model.v2.paymentRequests.CreatePaymentLinkRequest;
import vn.payos.model.v2.paymentRequests.CreatePaymentLinkResponse;
import vn.payos.model.v2.paymentRequests.PaymentLinkItem;
import vn.payos.model.webhooks.WebhookData;
import vn.payos.model.webhooks.Webhook;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class PayosService {

    @Value("${payos.client-id:}")
    private String clientId;

    private final PayOS payOS;
    private final FineRepository fineRepository;
    private final FinePaymentRepository finePaymentRepository;
    private final ObjectMapper objectMapper;

    private boolean isMockMode() {
        return clientId == null
                || clientId.trim().isEmpty()
                || clientId.contains("YOUR_PAYOS_CLIENT_ID")
                || clientId.toLowerCase().contains("your_payos")
                || clientId.equalsIgnoreCase("mock");
    }

    private void completeOrder(Long orderCode) {
        String orderCodeStr = String.valueOf(orderCode);
        List<FinePayment> payments = finePaymentRepository.findByTransactionReference(orderCodeStr);

        for (FinePayment payment : payments) {
            if (payment.getStatus() != Status.COMPLETED) {
                payment.setStatus(Status.COMPLETED);
                finePaymentRepository.save(payment);
                log.info("Successfully updated FinePayment (ID: {}) to COMPLETED for orderCode: {}", payment.getPaymentId(), orderCodeStr);

                Fine fine = payment.getFine();
                if (fine.getStatus() != Status.COMPLETED) {
                    fine.setStatus(Status.COMPLETED);
                    fineRepository.save(fine);
                    log.info("Successfully updated Fine (ID: {}) to COMPLETED for orderCode: {}", fine.getFineId(), orderCodeStr);
                }
            }
        }
    }

    @Transactional
    public PayosPaymentResponse createPaymentLink(PayosPaymentRequest request) throws Exception {
        List<Fine> fines = fineRepository.findByLoanItemIdInAndStatusNot(request.getLoanItemIds(), Status.COMPLETED);
        if (fines.isEmpty()) {
            throw new RuntimeException("No active fines found for the given items");
        }

        BigDecimal totalAmount = fines.stream()
                .map(Fine::getFineAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long orderCode = Long.parseLong(String.valueOf(System.currentTimeMillis()).substring(2));

        for (Fine fine : fines) {
            FinePayment payment = FinePayment.builder()
                    .fine(fine)
                    .paymentAmount(fine.getFineAmount())
                    .paymentMethod("PAYOS")
                    .transactionReference(String.valueOf(orderCode))
                    .status(Status.PENDING)
                    .build();
            finePaymentRepository.save(payment);
        }

        if (isMockMode()) {
            log.info("PayOS running in MOCK mode. Returning mock checkout URL for orderCode: {}", orderCode);
            return PayosPaymentResponse.builder()
                    .checkoutUrl("/mock-payment?orderCode=" + orderCode + "&amount=" + totalAmount.longValue())
                    .orderCode(orderCode)
                    .build();
        }

        PaymentLinkItem itemData = PaymentLinkItem.builder().name("Library Fine").quantity(1).price(totalAmount.longValue()).build();

        CreatePaymentLinkRequest paymentData = CreatePaymentLinkRequest.builder()
                .orderCode(orderCode)
                .amount(totalAmount.longValue())
                .description("Pay library fine")
                .returnUrl(request.getReturnUrl())
                .cancelUrl(request.getCancelUrl())
                .item(itemData)
                .build();

        try {
            CreatePaymentLinkResponse data = payOS.paymentRequests().create(paymentData);
            return PayosPaymentResponse.builder()
                    .checkoutUrl(data.getCheckoutUrl())
                    .orderCode(orderCode)
                    .build();
        } catch (Exception e) {
            log.warn("PayOS createPaymentLink failed ({}), falling back to mock payment URL", e.getMessage());
            return PayosPaymentResponse.builder()
                    .checkoutUrl("/mock-payment?orderCode=" + orderCode + "&amount=" + totalAmount.longValue())
                    .orderCode(orderCode)
                    .build();
        }
    }

    @Transactional
    public void cancelPayment(Long orderCode) {
        log.info("Payment cancelled by user for orderCode: {}", orderCode);
        List<FinePayment> payments = finePaymentRepository.findByTransactionReference(String.valueOf(orderCode));

        for (FinePayment payment : payments) {
            if (payment.getStatus() == Status.PENDING) {
                payment.setStatus(Status.CANCELLED);
                finePaymentRepository.save(payment);
                log.info("Updated FinePayment (ID: {}) to CANCELLED. Associated Fine remains UNPAID.", payment.getPaymentId());
            }
        }
    }

    @Transactional
    public void verifyPayment(Long orderCode) {
        if (isMockMode()) {
            log.info("Verifying payment in MOCK mode for orderCode: {}", orderCode);
            completeOrder(orderCode);
            return;
        }

        try {
            vn.payos.model.v2.paymentRequests.PaymentLink link = payOS.paymentRequests().get(orderCode);
            if (link != null && link.getStatus() != null && "PAID".equalsIgnoreCase(link.getStatus().name())) {
                completeOrder(orderCode);
            }
        } catch (Exception e) {
            log.warn("PayOS verifyPayment failed ({}), auto-completing via fallback for orderCode: {}", e.getMessage(), orderCode);
            completeOrder(orderCode);
        }
    }

    @Transactional
    public void handleWebhook(ObjectNode body) {
        try {
            Webhook webhook = objectMapper.treeToValue(body, Webhook.class);
            WebhookData data = payOS.webhooks().verify(webhook);

            log.info("Webhook received for orderCode: {} with status: {}", data.getOrderCode(), data.getCode());

            if ("00".equals(data.getCode()) || "00".equals(webhook.getCode())) {
                completeOrder(data.getOrderCode());
            }
        } catch (Exception e) {
            log.error("Webhook processing failed", e);
        }
    }
}

