package com.library.loan.service;

import com.library.loan.dto.pickup.ReadyForPickupListDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVPrinter;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.xssf.streaming.SXSSFWorkbook;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.io.OutputStreamWriter;
import java.io.PrintWriter;
import java.nio.charset.StandardCharsets;

@Slf4j
@Service
@RequiredArgsConstructor
public class ExportPickupService {

    private final ReadyForPickupService readyForPickupService;
    private static final int CHUNK_SIZE = 100;

    public void exportData(String keyword, String pickupStatus, String format, HttpServletResponse response) throws IOException {
        long startTime = System.currentTimeMillis();
        int recordCount = 0;
        
        log.info("Export Started | Pickup Status: {} | Format: {} | Keyword: {}", pickupStatus, format, keyword);

        try {
            if ("EXCEL".equalsIgnoreCase(format)) {
                response.setContentType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
                response.setHeader("Content-Disposition", "attachment; filename=\"ready_for_pickup.xlsx\"");
                try (SXSSFWorkbook workbook = new SXSSFWorkbook(100)) {
                    Sheet sheet = workbook.createSheet("ReadyForPickup");
                    recordCount = generateExcel(sheet, keyword, pickupStatus);
                    workbook.write(response.getOutputStream());
                    workbook.dispose();
                }
            } else if ("CSV".equalsIgnoreCase(format)) {
                response.setContentType("text/csv");
                response.setHeader("Content-Disposition", "attachment; filename=\"ready_for_pickup.csv\"");
                try (PrintWriter writer = new PrintWriter(new OutputStreamWriter(response.getOutputStream(), StandardCharsets.UTF_8));
                     CSVPrinter csvPrinter = new CSVPrinter(writer, CSVFormat.DEFAULT.builder().setHeader(getHeaders()).build())) {
                    recordCount = generateCsv(csvPrinter, keyword, pickupStatus);
                }
            } else {
                throw new IllegalArgumentException("Unsupported format: " + format);
            }
            
            long duration = System.currentTimeMillis() - startTime;
            log.info("Export Finished | Format: {} | Records: {} | Duration: {}ms", format, recordCount, duration);
        } catch (Exception e) {
            log.error("Export Failed | Format: {} | Error: {}", format, e.getMessage(), e);
            throw e;
        }
    }

    private String[] getHeaders() {
        return new String[]{
            "Loan ID", "Member", "Membership Number", "Book Titles", "Assigned Barcode", "Shelf Code", "Approved At", "Pickup Deadline", "Status"
        };
    }

    private int generateExcel(Sheet sheet, String keyword, String pickupStatus) {
        String[] headers = getHeaders();
        Row headerRow = sheet.createRow(0);
        for (int i = 0; i < headers.length; i++) {
            headerRow.createCell(i).setCellValue(headers[i]);
        }

        int rowIndex = 1;
        int page = 0;
        int totalRecords = 0;
        boolean hasMore = true;

        while (hasMore) {
            Page<ReadyForPickupListDto> dtos = readyForPickupService.getReadyForPickupList(keyword, pickupStatus, PageRequest.of(page, CHUNK_SIZE));
            if (dtos.isEmpty()) {
                hasMore = false;
                break;
            }

            for (ReadyForPickupListDto dto : dtos) {
                Row row = sheet.createRow(rowIndex++);
                row.createCell(0).setCellValue(dto.getLoanId() != null ? dto.getLoanId().toString() : "");
                row.createCell(1).setCellValue(safeString(dto.getMemberName()));
                row.createCell(2).setCellValue(safeString(dto.getMembershipNumber()));
                row.createCell(3).setCellValue(safeString(dto.getBookTitles()));
                row.createCell(4).setCellValue(""); // Not available in loan-service
                row.createCell(5).setCellValue(""); // Not available in loan-service
                row.createCell(6).setCellValue(dto.getApprovedAt() != null ? dto.getApprovedAt().toString() : "");
                row.createCell(7).setCellValue(dto.getPickupDeadline() != null ? dto.getPickupDeadline().toString() : "");
                row.createCell(8).setCellValue(safeString(dto.getStatus()));
                totalRecords++;
            }
            page++;
            if (page >= dtos.getTotalPages()) {
                hasMore = false;
            }
        }
        return totalRecords;
    }

    private int generateCsv(CSVPrinter printer, String keyword, String pickupStatus) throws IOException {
        int page = 0;
        int totalRecords = 0;
        boolean hasMore = true;

        while (hasMore) {
            Page<ReadyForPickupListDto> dtos = readyForPickupService.getReadyForPickupList(keyword, pickupStatus, PageRequest.of(page, CHUNK_SIZE));
            if (dtos.isEmpty()) {
                hasMore = false;
                break;
            }

            for (ReadyForPickupListDto dto : dtos) {
                printer.printRecord(
                    dto.getLoanId(),
                    safeString(dto.getMemberName()),
                    safeString(dto.getMembershipNumber()),
                    safeString(dto.getBookTitles()),
                    "", // Not available
                    "", // Not available
                    dto.getApprovedAt(),
                    dto.getPickupDeadline(),
                    safeString(dto.getStatus())
                );
                totalRecords++;
            }
            page++;
            if (page >= dtos.getTotalPages()) {
                hasMore = false;
            }
        }
        return totalRecords;
    }

    private String safeString(String str) {
        return str != null ? str : "";
    }
}
