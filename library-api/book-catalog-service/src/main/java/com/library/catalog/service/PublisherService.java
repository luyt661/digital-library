package com.library.catalog.service;
import com.library.catalog.dto.PublisherDto;
import com.library.catalog.mapper.PublisherMapper;
import com.library.catalog.repository.PublisherRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PublisherService {
    private final PublisherRepository repository;
    private final PublisherMapper mapper;

    public List<PublisherDto> getAll() {
        return repository.findAll().stream().map(mapper::toDto).collect(Collectors.toList());
    }
    
    private String normalizeName(String input) {
        if (input == null) return null;
        return input.trim().replaceAll("\\s+", " ");
    }

    public PublisherDto create(PublisherDto dto) {
        String normalizedName = normalizeName(dto.getName());
        if (repository.existsByNameIgnoreCase(normalizedName)) {
            throw new com.library.catalog.exception.DuplicateResourceException("This publisher already exists.");
        }
        dto.setName(normalizedName);
        return mapper.toDto(repository.save(mapper.toEntity(dto)));
    }
}
