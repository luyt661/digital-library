package com.library.fine.controller;

import com.library.fine.dto.CalculateFineBatchRequest;
import com.library.fine.dto.CalculateFineBatchResponse;
import com.library.fine.service.FineService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/internal/fines")
@RequiredArgsConstructor
public class InternalFineController {
    private final FineService fineService;

    @PostMapping("/calculate-batch")
    public CalculateFineBatchResponse calculateBatch(@RequestBody CalculateFineBatchRequest request) {
        return fineService.calculateFineBatch(request);
    }

    @PostMapping
    public com.library.fine.dto.FineDto createFine(@RequestBody com.library.fine.dto.CreateFineRequest request) {
        return fineService.createFine(request);
    }

    @org.springframework.web.bind.annotation.GetMapping("/stats/members-batch")
    public java.util.List<com.library.fine.dto.MemberFineStatsDto> getMemberFineStatsBatch(@org.springframework.web.bind.annotation.RequestParam java.util.List<Integer> memberIds) {
        return fineService.getMemberFineStatsBatch(memberIds);
    }
}
