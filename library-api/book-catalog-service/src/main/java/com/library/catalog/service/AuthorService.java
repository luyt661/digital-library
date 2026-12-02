package com.library.catalog.service;
import com.library.catalog.dto.AuthorDto;
import com.library.catalog.mapper.AuthorMapper;
import com.library.catalog.repository.AuthorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AuthorService {
    private final AuthorRepository repository;
    private final AuthorMapper mapper;

    public List<AuthorDto> getAll() {
        return repository.findAll().stream().map(mapper::toDto).collect(Collectors.toList());
    }
    
    private String normalizeName(String input) {
        if (input == null) return null;
        return input.trim().replaceAll("\\s+", " ");
    }

    public AuthorDto create(AuthorDto dto) {
        String normalizedName = normalizeName(dto.getFullName());
        if (repository.existsByFullNameIgnoreCase(normalizedName)) {
            throw new com.library.catalog.exception.DuplicateResourceException("This author already exists.");
        }
        dto.setFullName(normalizedName);
        return mapper.toDto(repository.save(mapper.toEntity(dto)));
    }
}
