package com.library.catalog.service;

import com.library.catalog.dto.CatalogSearchDto;
import com.library.catalog.entity.Book;
import com.library.catalog.entity.BookCopy;
import com.library.catalog.entity.BookType;
import com.library.catalog.entity.Status;
import com.library.catalog.repository.BookRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVPrinter;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.xssf.streaming.SXSSFWorkbook;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.io.OutputStreamWriter;
import java.io.PrintWriter;
import java.nio.charset.StandardCharsets;

@Slf4j
@Service
@RequiredArgsConstructor
public class ExportService {

    private final BookRepository bookRepository;
    private static final int CHUNK_SIZE = 100;

    @Transactional(readOnly = true)
    public void exportData(String keyword, java.util.List<Integer> categoryId, java.util.List<Integer> authorId, java.util.List<Integer> publisherId, java.util.List<String> language, java.util.List<String> bookTypeStr, java.util.List<String> availabilityStr, String exportType, String format, HttpServletResponse response) throws IOException {
        long startTime = System.currentTimeMillis();
        int recordCount = 0;
        
        log.info("Export Started | Type: {} | Format: {}", exportType, format);

        String kw = keyword != null && !keyword.trim().isEmpty() ? keyword.trim() : null;
        boolean hasCategory = categoryId != null && !categoryId.isEmpty();
        boolean hasAuthor = authorId != null && !authorId.isEmpty();
        boolean hasPublisher = publisherId != null && !publisherId.isEmpty();
        boolean hasLanguage = language != null && !language.isEmpty();
        
        java.util.List<BookType> bookTypes = null;
        if (bookTypeStr != null && !bookTypeStr.isEmpty()) {
            bookTypes = bookTypeStr.stream().map(String::toUpperCase).map(BookType::valueOf).collect(java.util.stream.Collectors.toList());
        }
        boolean hasBookType = bookTypes != null && !bookTypes.isEmpty();

        String availability = null;
        if (availabilityStr != null && availabilityStr.size() == 1) {
            availability = availabilityStr.get(0).toUpperCase();
        }

        try {
            if ("EXCEL".equalsIgnoreCase(format)) {
                response.setContentType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
                response.setHeader("Content-Disposition", "attachment; filename=\"export.xlsx\"");
                try (SXSSFWorkbook workbook = new SXSSFWorkbook(100)) {
                    Sheet sheet = workbook.createSheet("Export");
                    recordCount = generateExcel(sheet, kw, hasCategory, categoryId, hasAuthor, authorId, hasPublisher, publisherId, hasLanguage, language, hasBookType, bookTypes, availability, exportType);
                    workbook.write(response.getOutputStream());
                    workbook.dispose();
                }
            } else if ("CSV".equalsIgnoreCase(format)) {
                response.setContentType("text/csv");
                response.setHeader("Content-Disposition", "attachment; filename=\"export.csv\"");
                try (PrintWriter writer = new PrintWriter(new OutputStreamWriter(response.getOutputStream(), StandardCharsets.UTF_8));
                     CSVPrinter csvPrinter = new CSVPrinter(writer, CSVFormat.DEFAULT.builder().setHeader(getHeaders(exportType)).build())) {
                    recordCount = generateCsv(csvPrinter, kw, hasCategory, categoryId, hasAuthor, authorId, hasPublisher, publisherId, hasLanguage, language, hasBookType, bookTypes, availability, exportType);
                }
            } else {
                throw new IllegalArgumentException("Unsupported format: " + format);
            }
            
            long duration = System.currentTimeMillis() - startTime;
            log.info("Export Finished | Type: {} | Format: {} | Records: {} | Duration: {}ms", exportType, format, recordCount, duration);
        } catch (Exception e) {
            log.error("Export Failed | Type: {} | Format: {} | Error: {}", exportType, format, e.getMessage(), e);
            throw e;
        }
    }

    private String[] getHeaders(String exportType) {
        if ("BOOK".equalsIgnoreCase(exportType)) {
            return new String[]{
                "ISBN", "Title", "Publication Year", "Language", "Book Type",
                "Author Name", "Publisher Name", "Category Name", "Status", "Total Copies",
                "Available Copies", "Created At", "Updated At", "File Format", "Max Concurrent Loans",
                "Access Duration", "Download Allowed"
            };
        } else {
            return new String[]{
                "Barcode", "Shelf Code", "Book Title", "ISBN", "Author", "Publisher",
                "Category", "Condition", "Status", "Created At", "Updated At"
            };
        }
    }

    private int generateExcel(Sheet sheet, String kw, boolean hasCategory, java.util.List<Integer> categoryId, boolean hasAuthor, java.util.List<Integer> authorId, boolean hasPublisher, java.util.List<Integer> publisherId, boolean hasLanguage, java.util.List<String> language, boolean hasBookType, java.util.List<BookType> bookTypes, String availability, String exportType) {
        String[] headers = getHeaders(exportType);
        Row headerRow = sheet.createRow(0);
        for (int i = 0; i < headers.length; i++) {
            headerRow.createCell(i).setCellValue(headers[i]);
        }

        int rowIndex = 1;
        int page = 0;
        int totalRecords = 0;
        boolean hasMore = true;

        while (hasMore) {
            Page<Book> books = bookRepository.findEntitiesByFilters(kw, hasCategory, categoryId, hasAuthor, authorId, hasPublisher, publisherId, hasLanguage, language, hasBookType, bookTypes, availability, PageRequest.of(page, CHUNK_SIZE, Sort.by(Sort.Direction.DESC, "bookId")));
            if (books.isEmpty()) {
                hasMore = false;
                break;
            }

            for (Book book : books) {
                if ("BOOK".equalsIgnoreCase(exportType)) {
                    Row row = sheet.createRow(rowIndex++);
                    writeBookToExcel(row, book);
                    totalRecords++;
                } else {
                    if (book.getBookCopies() != null) {
                        for (BookCopy copy : book.getBookCopies()) {
                            Row row = sheet.createRow(rowIndex++);
                            writeCopyToExcel(row, copy, book);
                            totalRecords++;
                        }
                    }
                }
            }
            page++;
            if (page >= books.getTotalPages()) {
                hasMore = false;
            }
        }
        return totalRecords;
    }

    private int generateCsv(CSVPrinter printer, String kw, boolean hasCategory, java.util.List<Integer> categoryId, boolean hasAuthor, java.util.List<Integer> authorId, boolean hasPublisher, java.util.List<Integer> publisherId, boolean hasLanguage, java.util.List<String> language, boolean hasBookType, java.util.List<BookType> bookTypes, String availability, String exportType) throws IOException {
        int page = 0;
        int totalRecords = 0;
        boolean hasMore = true;

        while (hasMore) {
            Page<Book> books = bookRepository.findEntitiesByFilters(kw, hasCategory, categoryId, hasAuthor, authorId, hasPublisher, publisherId, hasLanguage, language, hasBookType, bookTypes, availability, PageRequest.of(page, CHUNK_SIZE, Sort.by(Sort.Direction.DESC, "bookId")));
            if (books.isEmpty()) {
                hasMore = false;
                break;
            }

            for (Book book : books) {
                if ("BOOK".equalsIgnoreCase(exportType)) {
                    writeBookToCsv(printer, book);
                    totalRecords++;
                } else {
                    if (book.getBookCopies() != null) {
                        for (BookCopy copy : book.getBookCopies()) {
                            writeCopyToCsv(printer, copy, book);
                            totalRecords++;
                        }
                    }
                }
            }
            page++;
            if (page >= books.getTotalPages()) {
                hasMore = false;
            }
        }
        return totalRecords;
    }

    private void writeBookToExcel(Row row, Book book) {
        row.createCell(0).setCellValue(safeString(book.getIsbn()));
        row.createCell(1).setCellValue(safeString(book.getTitle()));
        row.createCell(2).setCellValue(book.getPublicationYear() != null ? book.getPublicationYear().toString() : "");
        row.createCell(3).setCellValue(safeString(book.getLanguage()));
        row.createCell(4).setCellValue(book.getBookType() != null ? book.getBookType().name() : "");
        row.createCell(5).setCellValue(book.getAuthor() != null ? book.getAuthor().getFullName() : "");
        row.createCell(6).setCellValue(book.getPublisher() != null ? book.getPublisher().getName() : "");
        row.createCell(7).setCellValue(book.getCategory() != null ? book.getCategory().getName() : "");
        row.createCell(8).setCellValue(book.getStatus() != null ? book.getStatus().name() : "");
        
        long totalCopies = book.getBookCopies() != null ? book.getBookCopies().size() : 0;
        long availableCopies = book.getBookCopies() != null ? book.getBookCopies().stream().filter(c -> c.getStatus() == Status.ACTIVE).count() : 0;
        
        row.createCell(9).setCellValue(totalCopies);
        row.createCell(10).setCellValue(availableCopies);
        row.createCell(11).setCellValue(book.getCreatedAt() != null ? book.getCreatedAt().toString() : "");
        row.createCell(12).setCellValue(book.getUpdatedAt() != null ? book.getUpdatedAt().toString() : "");

        if (book.getBookType() == BookType.DIGITAL && book.getDigitalBookDetail() != null) {
            row.createCell(13).setCellValue(safeString(book.getDigitalBookDetail().getFileFormat()));
            row.createCell(14).setCellValue(book.getDigitalBookDetail().getMaxConcurrentLoans() != null ? book.getDigitalBookDetail().getMaxConcurrentLoans().toString() : "");
            row.createCell(15).setCellValue(book.getDigitalBookDetail().getAccessDurationDays() != null ? book.getDigitalBookDetail().getAccessDurationDays().toString() : "");
            row.createCell(16).setCellValue(book.getDigitalBookDetail().getDownloadAllowed() != null ? book.getDigitalBookDetail().getDownloadAllowed().toString() : "");
        } else {
            row.createCell(13).setCellValue("");
            row.createCell(14).setCellValue("");
            row.createCell(15).setCellValue("");
            row.createCell(16).setCellValue("");
        }
    }

    private void writeCopyToExcel(Row row, BookCopy copy, Book book) {
        row.createCell(0).setCellValue(safeString(copy.getBarcode()));
        row.createCell(1).setCellValue(safeString(copy.getShelfCode()));
        row.createCell(2).setCellValue(safeString(book.getTitle()));
        row.createCell(3).setCellValue(safeString(book.getIsbn()));
        row.createCell(4).setCellValue(book.getAuthor() != null ? book.getAuthor().getFullName() : "");
        row.createCell(5).setCellValue(book.getPublisher() != null ? book.getPublisher().getName() : "");
        row.createCell(6).setCellValue(book.getCategory() != null ? book.getCategory().getName() : "");
        row.createCell(7).setCellValue(safeString(copy.getConditionStatus()));
        row.createCell(8).setCellValue(copy.getStatus() != null ? copy.getStatus().name() : "");
        row.createCell(9).setCellValue(copy.getCreatedAt() != null ? copy.getCreatedAt().toString() : "");
        row.createCell(10).setCellValue(copy.getUpdatedAt() != null ? copy.getUpdatedAt().toString() : "");
    }

    private void writeBookToCsv(CSVPrinter printer, Book book) throws IOException {
        long totalCopies = book.getBookCopies() != null ? book.getBookCopies().size() : 0;
        long availableCopies = book.getBookCopies() != null ? book.getBookCopies().stream().filter(c -> c.getStatus() == Status.ACTIVE).count() : 0;
        
        String fileFormat = "", maxLoans = "", accessDuration = "", downloadAllowed = "";
        if (book.getBookType() == BookType.DIGITAL && book.getDigitalBookDetail() != null) {
            fileFormat = safeString(book.getDigitalBookDetail().getFileFormat());
            maxLoans = book.getDigitalBookDetail().getMaxConcurrentLoans() != null ? book.getDigitalBookDetail().getMaxConcurrentLoans().toString() : "";
            accessDuration = book.getDigitalBookDetail().getAccessDurationDays() != null ? book.getDigitalBookDetail().getAccessDurationDays().toString() : "";
            downloadAllowed = book.getDigitalBookDetail().getDownloadAllowed() != null ? book.getDigitalBookDetail().getDownloadAllowed().toString() : "";
        }

        printer.printRecord(
            safeString(book.getIsbn()),
            safeString(book.getTitle()),
            book.getPublicationYear(),
            safeString(book.getLanguage()),
            book.getBookType() != null ? book.getBookType().name() : "",
            book.getAuthor() != null ? book.getAuthor().getFullName() : "",
            book.getPublisher() != null ? book.getPublisher().getName() : "",
            book.getCategory() != null ? book.getCategory().getName() : "",
            book.getStatus() != null ? book.getStatus().name() : "",
            totalCopies,
            availableCopies,
            book.getCreatedAt(),
            book.getUpdatedAt(),
            fileFormat,
            maxLoans,
            accessDuration,
            downloadAllowed
        );
    }

    private void writeCopyToCsv(CSVPrinter printer, BookCopy copy, Book book) throws IOException {
        printer.printRecord(
            safeString(copy.getBarcode()),
            safeString(copy.getShelfCode()),
            safeString(book.getTitle()),
            safeString(book.getIsbn()),
            book.getAuthor() != null ? book.getAuthor().getFullName() : "",
            book.getPublisher() != null ? book.getPublisher().getName() : "",
            book.getCategory() != null ? book.getCategory().getName() : "",
            safeString(copy.getConditionStatus()),
            copy.getStatus() != null ? copy.getStatus().name() : "",
            copy.getCreatedAt(),
            copy.getUpdatedAt()
        );
    }

    private String safeString(String str) {
        return str != null ? str : "";
    }
}
