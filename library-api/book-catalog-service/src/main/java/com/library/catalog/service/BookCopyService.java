package com.library.catalog.service;
import com.library.catalog.dto.BookCopyDto;
import com.library.catalog.mapper.BookCopyMapper;
import com.library.catalog.repository.BookCopyRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BookCopyService {
    private final BookCopyRepository repository;
    private final BookCopyMapper mapper;

    public List<BookCopyDto> getAll() {
        return repository.findAll().stream().map(mapper::toDto).collect(Collectors.toList());
    }
    
    public BookCopyDto create(BookCopyDto dto) {
        return mapper.toDto(repository.save(mapper.toEntity(dto)));
    }

    public List<com.library.catalog.dto.BookAvailabilityDto> getAvailability(List<Integer> bookIds) {
        return repository.getAvailability(bookIds);
    }

    public List<BookCopyDto> getCopiesBatch(List<Integer> copyIds) {
        return repository.findByCopyIdIn(copyIds).stream().map(mapper::toDto).collect(Collectors.toList());
    }

    public BookCopyDto getByBarcode(String barcode) {
        return repository.findByBarcode(barcode)
                .map(mapper::toDto)
                .orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND, "Book copy not found for barcode: " + barcode));
    }

    @org.springframework.transaction.annotation.Transactional
    public List<BookCopyDto> reserveCopies(List<Integer> copyIds) {
        List<com.library.catalog.entity.BookCopy> copies = repository.findAllByIdInAndLock(copyIds);
        
        if (copies.size() != copyIds.size()) {
            throw new RuntimeException("One or more book copies not found");
        }
        
        for (com.library.catalog.entity.BookCopy copy : copies) {
            if (copy.getStatus() != com.library.catalog.entity.Status.ACTIVE) {
                throw new RuntimeException("Book copy " + copy.getCopyId() + " is not ACTIVE");
            }
        }
        
        for (com.library.catalog.entity.BookCopy copy : copies) {
            copy.setStatus(com.library.catalog.entity.Status.PENDING);
        }
        
        return repository.saveAll(copies).stream().map(mapper::toDto).collect(Collectors.toList());
    }
}
