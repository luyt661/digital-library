package com.library.fine.service;

import com.library.fine.dto.FinePolicyDto;
import com.library.fine.entity.FinePolicy;
import com.library.fine.mapper.FineMapper;
import com.library.fine.repository.FinePolicyRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FinePolicyService {
    private final FinePolicyRepository repository;
    private final FineMapper mapper;

    public List<FinePolicyDto> getAllPolicies() {
        return repository.findAll().stream().map(mapper::toDto).collect(Collectors.toList());
    }

    public FinePolicyDto createPolicy(FinePolicyDto dto) {
        FinePolicy policy = mapper.toEntity(dto);
        return mapper.toDto(repository.save(policy));
    }

    public FinePolicyDto getActivePolicy() {
        List<FinePolicy> activePolicies = repository.findByIsActiveTrue();
        if (activePolicies.isEmpty()) {
            return null;
        }
        return mapper.toDto(activePolicies.get(0));
    }

    public FinePolicyDto updateActivePolicy(FinePolicyDto dto) {
        List<FinePolicy> activePolicies = repository.findByIsActiveTrue();
        FinePolicy policy;
        if (activePolicies.isEmpty()) {
            policy = new FinePolicy();
            policy.setName("Default Fine Policy");
            policy.setIsActive(true);
        } else {
            policy = activePolicies.get(0);
        }
        
        policy.setDailyRate(dto.getDailyRate());
        policy.setGraceDays(dto.getGraceDays());
        policy.setMaximumFine(dto.getMaximumFine());
        
        return mapper.toDto(repository.save(policy));
    }
}
