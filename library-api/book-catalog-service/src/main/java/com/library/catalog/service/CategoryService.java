package com.library.catalog.service;
import com.library.catalog.dto.CategoryDto;
import com.library.catalog.mapper.CategoryMapper;
import com.library.catalog.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CategoryService {
    private final CategoryRepository repository;
    private final CategoryMapper mapper;

    public List<CategoryDto> getAll() {
        return repository.findAll().stream().map(mapper::toDto).collect(Collectors.toList());
    }
    
    private String normalizeName(String input) {
        if (input == null) return null;
        return input.trim().replaceAll("\\s+", " ");
    }

    public CategoryDto create(CategoryDto dto) {
        String normalizedName = normalizeName(dto.getName());
        if (repository.existsByNameIgnoreCase(normalizedName)) {
            throw new com.library.catalog.exception.DuplicateResourceException("This category already exists.");
        }
        dto.setName(normalizedName);
        return mapper.toDto(repository.save(mapper.toEntity(dto)));
    }

    public List<com.library.catalog.dto.CategoryStatsDto> getCategoryStats() {
        return repository.getCategoryStats();
    }
}
