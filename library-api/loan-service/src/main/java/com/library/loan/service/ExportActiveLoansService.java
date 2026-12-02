package com.library.loan.service;

import com.library.loan.dto.activeloan.ActiveLoanResponse;
import com.library.loan.entity.Status;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import jakarta.servlet.http.HttpServletResponse;

import java.io.OutputStream;
import java.io.PrintWriter;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ExportActiveLoansService {

    private final ActiveLoansService activeLoansService;
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    @Transactional(readOnly = true)
    public void exportData(String keyword, String loanStatusFilter, String dueDateFilter, Integer categoryId, Integer authorId, Integer publisherId, String format, HttpServletResponse response) throws java.io.IOException {
        log.info("Exporting Active Loans data. Format: {}", format);

        PageRequest pageRequest = PageRequest.of(0, 10000, Sort.by(Sort.Direction.DESC, "loanId"));
        Page<ActiveLoanResponse> page = activeLoansService.getActiveLoansList(keyword, loanStatusFilter, dueDateFilter, categoryId, authorId, publisherId, pageRequest);
        List<ActiveLoanResponse> data = page.getContent();

        String filename = "active-loans-" + System.currentTimeMillis();

        if ("CSV".equalsIgnoreCase(format)) {
            response.setContentType("text/csv");
            response.setHeader("Content-Disposition", "attachment; filename=\"" + filename + ".csv\"");
            exportToCsv(data, response.getOutputStream());
        } else if ("EXCEL".equalsIgnoreCase(format)) {
            response.setContentType("application/vnd.ms-excel");
            response.setHeader("Content-Disposition", "attachment; filename=\"" + filename + ".xls\"");
            exportToExcel(data, response.getOutputStream());
        } else {
            throw new IllegalArgumentException("Unsupported format: " + format);
        }
        
        log.info("Export completed for {} records", data.size());
    }

    private void exportToCsv(List<ActiveLoanResponse> data, OutputStream outputStream) {
        try (PrintWriter writer = new PrintWriter(outputStream)) {
            // Write BOM
            writer.write('\ufeff');

            // Header
            writer.println("Loan ID,Membership Number,Member Name,Book Titles,Borrowed Date,Due Date,Remaining Days,Status");

            // Data
            for (ActiveLoanResponse dto : data) {
                writer.print(escapeCsv(dto.getLoanId() != null ? "#L-" + dto.getLoanId() : ""));
                writer.print(",");
                writer.print(escapeCsv(dto.getMembershipNumber()));
                writer.print(",");
                writer.print(escapeCsv(dto.getMemberName()));
                writer.print(",");
                writer.print(escapeCsv(dto.getBookTitles()));
                writer.print(",");
                writer.print(escapeCsv(dto.getBorrowedDate() != null ? dto.getBorrowedDate().format(DATE_FORMATTER) : ""));
                writer.print(",");
                writer.print(escapeCsv(dto.getNearestDueDate() != null ? dto.getNearestDueDate().format(DATE_FORMATTER) : ""));
                writer.print(",");
                writer.print(escapeCsv(dto.getRemainingDays()));
                writer.print(",");
                writer.println(escapeCsv(dto.getStatus()));
            }
        }
    }

    private void exportToExcel(List<ActiveLoanResponse> data, OutputStream outputStream) {
        try (PrintWriter writer = new PrintWriter(outputStream)) {
            writer.write('\ufeff');
            writer.println("Loan ID\tMembership Number\tMember Name\tBook Titles\tBorrowed Date\tDue Date\tRemaining Days\tStatus");
            for (ActiveLoanResponse dto : data) {
                writer.print((dto.getLoanId() != null ? "#L-" + dto.getLoanId() : "") + "\t");
                writer.print((dto.getMembershipNumber() != null ? dto.getMembershipNumber() : "") + "\t");
                writer.print((dto.getMemberName() != null ? dto.getMemberName() : "") + "\t");
                writer.print((dto.getBookTitles() != null ? dto.getBookTitles() : "") + "\t");
                writer.print((dto.getBorrowedDate() != null ? dto.getBorrowedDate().format(DATE_FORMATTER) : "") + "\t");
                writer.print((dto.getNearestDueDate() != null ? dto.getNearestDueDate().format(DATE_FORMATTER) : "") + "\t");
                writer.print((dto.getRemainingDays() != null ? dto.getRemainingDays() : "") + "\t");
                writer.println(dto.getStatus() != null ? dto.getStatus() : "");
            }
        }
    }

    private String escapeCsv(String value) {
        if (value == null) return "";
        if (value.contains(",") || value.contains("\"") || value.contains("\n")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }
}
