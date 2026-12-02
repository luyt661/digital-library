package com.library.loan.controller;

import com.library.loan.dto.pickup.PickupSummaryDto;
import com.library.loan.dto.pickup.ReadyForPickupDetailDto;
import com.library.loan.dto.pickup.ReadyForPickupListDto;
import com.library.loan.service.ReadyForPickupService;
import com.library.loan.service.ExportPickupService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpServletResponse;

@Slf4j
@RestController
@RequestMapping("/api/loans/admin/ready-for-pickup")
@RequiredArgsConstructor
public class ReadyForPickupController {

    private final ReadyForPickupService readyForPickupService;
    private final ExportPickupService exportPickupService;

    @GetMapping("/summary")
    @PreAuthorize("hasAnyRole('LIBRARIAN', 'ADMIN')")
    public ResponseEntity<PickupSummaryDto> getSummary() {
        return ResponseEntity.ok(readyForPickupService.getSummary());
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('LIBRARIAN', 'ADMIN')")
    public ResponseEntity<Page<ReadyForPickupListDto>> getList(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String pickupStatus,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "approvedAt,desc") String sort) {
        
        String[] sortParams = sort.split(",");
        Sort.Direction direction = sortParams.length > 1 && sortParams[1].equalsIgnoreCase("asc") ? 
            Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, sortParams[0]));
        
        return ResponseEntity.ok(readyForPickupService.getReadyForPickupList(keyword, pickupStatus, pageable));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('LIBRARIAN', 'ADMIN')")
    public ResponseEntity<ReadyForPickupDetailDto> getDetail(@PathVariable Integer id) {
        return ResponseEntity.ok(readyForPickupService.getReadyForPickupDetail(id));
    }

    @PostMapping("/{id}/complete")
    @PreAuthorize("hasAnyRole('LIBRARIAN', 'ADMIN')")
    public ResponseEntity<Void> completePickup(@PathVariable Integer id) {
        readyForPickupService.completePickup(id);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{loanId}/items/{itemId}")
    @PreAuthorize("hasAnyRole('LIBRARIAN', 'ADMIN')")
    public ResponseEntity<Void> removeBookFromRequest(@PathVariable Integer loanId, @PathVariable Integer itemId) {
        readyForPickupService.removeBookFromRequest(loanId, itemId);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{loanId}/items/{itemId}/barcode")
    @PreAuthorize("hasAnyRole('LIBRARIAN', 'ADMIN')")
    public ResponseEntity<Void> changeBarcode(@PathVariable Integer loanId, @PathVariable Integer itemId, @RequestBody java.util.Map<String, String> body) {
        String newBarcode = body.get("barcode");
        if (newBarcode == null || newBarcode.isBlank()) {
            return ResponseEntity.badRequest().build();
        }
        readyForPickupService.changeBarcode(loanId, itemId, newBarcode);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/export")
    @PreAuthorize("hasAnyRole('LIBRARIAN', 'ADMIN')")
    public void export(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String pickupStatus,
            @RequestParam(defaultValue = "CSV") String format,
            HttpServletResponse response) throws java.io.IOException {
        exportPickupService.exportData(keyword, pickupStatus, format, response);
    }
}
