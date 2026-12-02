package com.library.fine.service;

import com.library.fine.dto.*;
import com.library.fine.entity.*;
import com.library.fine.mapper.FineMapper;
import com.library.fine.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FineService {
    private final FineRepository fineRepository;
    private final FinePaymentRepository finePaymentRepository;
    private final FinePolicyRepository policyRepository;
    private final FineMapper mapper;

    @Transactional
    public FineDto createFine(CreateFineRequest request) {
        List<FinePolicy> activePolicies = policyRepository.findByIsActiveTrue();
        if (activePolicies.isEmpty()) {
            throw new RuntimeException("No active fine policy found");
        }
        FinePolicy policy = activePolicies.get(0);
        
        BigDecimal amount = BigDecimal.ZERO;
        if (request.getOverdueDays() > policy.getGraceDays()) {
            amount = policy.getDailyRate().multiply(BigDecimal.valueOf(request.getOverdueDays() - policy.getGraceDays()));
            if (policy.getMaximumFine() != null && amount.compareTo(policy.getMaximumFine()) > 0) {
                amount = policy.getMaximumFine();
            }
        }

        java.util.Optional<Fine> existingFineOpt = fineRepository.findByLoanItemId(request.getLoanItemId());
        Fine fine;
        if (existingFineOpt.isPresent()) {
            fine = existingFineOpt.get();
            if (fine.getStatus() != Status.COMPLETED) {
                fine.setFineAmount(amount);
                fine.setDailyRateSnapshot(policy.getDailyRate());
                fine.setPolicy(policy);
                if (amount.compareTo(BigDecimal.ZERO) == 0) {
                    fine.setStatus(Status.COMPLETED);
                } else if (fine.getStatus() != Status.PARTIAL) {
                    fine.setStatus(Status.UNPAID);
                }
            }
        } else {
            fine = Fine.builder()
                    .memberId(request.getMemberId())
                    .loanItemId(request.getLoanItemId())
                    .policy(policy)
                    .dailyRateSnapshot(policy.getDailyRate())
                    .fineAmount(amount)
                    .status(amount.compareTo(BigDecimal.ZERO) == 0 ? Status.COMPLETED : Status.UNPAID)
                    .build();
        }
                
        return mapper.toDto(fineRepository.save(fine));
    }

    @Transactional
    public FineDto addPayment(Integer fineId, CreatePaymentRequest request) {
        Fine fine = fineRepository.findById(fineId).orElseThrow(() -> new RuntimeException("Fine not found"));
        
        if (fine.getStatus() == Status.COMPLETED || fine.getStatus() == Status.CANCELLED) {
            throw new RuntimeException("Fine is already closed");
        }

        FinePayment payment = FinePayment.builder()
                .fine(fine)
                .paymentAmount(request.getAmount())
                .paymentMethod(request.getPaymentMethod())
                .build();
                
        finePaymentRepository.save(payment);
        
        // Recalculate status
        BigDecimal totalPaid = fine.getPayments().stream()
                .map(FinePayment::getPaymentAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .add(request.getAmount()); // add the new payment
                
        if (totalPaid.compareTo(fine.getFineAmount()) >= 0) {
            fine.setStatus(Status.COMPLETED);
        } else {
            fine.setStatus(Status.PARTIAL);
        }
        
        return mapper.toDto(fineRepository.save(fine));
    }

    @Transactional(readOnly = true)
    public List<MemberFineStatsDto> getMemberFineStatsBatch(List<Integer> memberIds) {
        if (memberIds == null || memberIds.isEmpty()) return List.of();
        
        List<Fine> fines = fineRepository.findByMemberIdInAndStatusIn(
                memberIds, List.of(Status.UNPAID, Status.PARTIAL));
                
        java.util.Map<Integer, BigDecimal> sums = new java.util.HashMap<>();
        java.util.Map<Integer, Integer> counts = new java.util.HashMap<>();
        for (Integer id : memberIds) { 
            sums.put(id, BigDecimal.ZERO); 
            counts.put(id, 0);
        }
        
        for (Fine fine : fines) {
            BigDecimal paid = fine.getPayments() != null ? 
                    fine.getPayments().stream()
                        .map(FinePayment::getPaymentAmount)
                        .reduce(BigDecimal.ZERO, BigDecimal::add) 
                    : BigDecimal.ZERO;
                    
            BigDecimal unpaid = fine.getFineAmount().subtract(paid);
            if (unpaid.compareTo(BigDecimal.ZERO) < 0) unpaid = BigDecimal.ZERO;
            
            if (unpaid.compareTo(BigDecimal.ZERO) > 0) {
                sums.put(fine.getMemberId(), sums.get(fine.getMemberId()).add(unpaid));
                counts.put(fine.getMemberId(), counts.get(fine.getMemberId()) + 1);
            }
        }
        
        return sums.entrySet().stream()
                .map(e -> new MemberFineStatsDto(e.getKey(), e.getValue(), counts.get(e.getKey())))
                .collect(Collectors.toList());
    }

    @Transactional
    public CalculateFineBatchResponse calculateFineBatch(CalculateFineBatchRequest request) {
        if (request.getItems() == null || request.getItems().isEmpty()) {
            return new CalculateFineBatchResponse(List.of());
        }

        List<Integer> loanItemIds = request.getItems().stream()
                .map(CalculateFineBatchRequest.LoanItemOverdueDto::getLoanItemId)
                .collect(Collectors.toList());

        List<Fine> existingFines = fineRepository.findByLoanItemIdIn(loanItemIds);
        java.util.Map<Integer, Fine> fineMap = existingFines.stream()
                .collect(Collectors.toMap(Fine::getLoanItemId, f -> f, (a, b) -> a));

        List<FinePolicy> activePolicies = policyRepository.findByIsActiveTrue();
        FinePolicy policy = activePolicies.isEmpty() ? null : activePolicies.get(0);

        List<CalculateFineBatchResponse.FineCalculationResult> results = request.getItems().stream().map(item -> {
            BigDecimal fineAmount = BigDecimal.ZERO;
            Fine existing = fineMap.get(item.getLoanItemId());

            String fineStatus = "UNPAID";
            if (existing != null && existing.getStatus() == Status.COMPLETED) {
                fineAmount = existing.getFineAmount();
                fineStatus = "COMPLETED";
            } else if (policy != null && item.getOverdueDays() != null && item.getOverdueDays() > policy.getGraceDays()) {
                fineAmount = policy.getDailyRate().multiply(BigDecimal.valueOf(item.getOverdueDays() - policy.getGraceDays()));
                if (policy.getMaximumFine() != null && fineAmount.compareTo(policy.getMaximumFine()) > 0) {
                    fineAmount = policy.getMaximumFine();
                }
                
                if (existing != null) {
                    existing.setFineAmount(fineAmount);
                    fineRepository.save(existing);
                } else if (fineAmount.compareTo(BigDecimal.ZERO) > 0) {
                    Fine newFine = Fine.builder()
                            .memberId(item.getMemberId() != null ? item.getMemberId() : 0)
                            .loanItemId(item.getLoanItemId())
                            .policy(policy)
                            .dailyRateSnapshot(policy.getDailyRate())
                            .fineAmount(fineAmount)
                            .status(Status.UNPAID)
                            .build();
                    fineRepository.save(newFine);
                }
            } else if (existing != null) {
                fineAmount = existing.getFineAmount();
            }

            return new CalculateFineBatchResponse.FineCalculationResult(item.getLoanItemId(), fineAmount, fineStatus);
        }).collect(Collectors.toList());

        return new CalculateFineBatchResponse(results);
    }
}
