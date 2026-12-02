package com.library.loan.service;

import com.library.loan.dto.BorrowingPolicyDto;
import com.library.loan.entity.BorrowingPolicy;
import com.library.loan.mapper.BorrowingPolicyMapper;
import com.library.loan.repository.BorrowingPolicyRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class BorrowingPolicyService {
    private final BorrowingPolicyRepository repository;
    private final BorrowingPolicyMapper mapper;

    public BorrowingPolicyDto getActivePolicy() {
        List<BorrowingPolicy> activePolicies = repository.findByIsActiveTrue();
        if (activePolicies.isEmpty()) {
            return getDefaultPolicy();
        }
        return mapper.toDto(activePolicies.get(0));
    }

    public BorrowingPolicy getActivePolicyEntity() {
        List<BorrowingPolicy> activePolicies = repository.findByIsActiveTrue();
        if (activePolicies.isEmpty()) {
            return getFallbackEntity();
        }
        return activePolicies.get(0);
    }

    public BorrowingPolicyDto updateActivePolicy(BorrowingPolicyDto dto) {
        List<BorrowingPolicy> activePolicies = repository.findByIsActiveTrue();
        BorrowingPolicy policy;
        if (activePolicies.isEmpty()) {
            policy = getFallbackEntity();
            policy.setIsActive(true);
        } else {
            policy = activePolicies.get(0);
        }
        
        policy.setAllowBookRenewal(dto.getAllowBookRenewal());
        policy.setMaxActiveLoans(dto.getMaxActiveLoans());
        policy.setDefaultDurationDays(dto.getDefaultDurationDays());
        policy.setMaxRenewals(dto.getMaxRenewals());
        policy.setMaxReservations(dto.getMaxReservations());
        policy.setReservationExpirationHours(dto.getReservationExpirationHours());
        
        return mapper.toDto(repository.save(policy));
    }

    private BorrowingPolicy getFallbackEntity() {
        return BorrowingPolicy.builder()
                .allowBookRenewal(true)
                .maxActiveLoans(5)
                .defaultDurationDays(14)
                .maxRenewals(2)
                .maxReservations(3)
                .reservationExpirationHours(48)
                .isActive(true)
                .build();
    }

    private BorrowingPolicyDto getDefaultPolicy() {
        return mapper.toDto(getFallbackEntity());
    }
}
