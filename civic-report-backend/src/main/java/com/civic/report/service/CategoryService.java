package com.civic.report.service;

import com.civic.report.dto.request.CategoryRequest;
import com.civic.report.dto.response.CategoryResponse;
import com.civic.report.entity.IssueCategory;
import com.civic.report.repository.IssueCategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final IssueCategoryRepository categoryRepository;

    public List<CategoryResponse> getAllActive() {
        return categoryRepository.findByIsActiveTrue()
                .stream().map(CategoryResponse::from).collect(Collectors.toList());
    }

    public List<CategoryResponse> getAll() {
        return categoryRepository.findAll()
                .stream().map(CategoryResponse::from).collect(Collectors.toList());
    }

    public CategoryResponse getById(Long id) {
        return categoryRepository.findById(id)
                .map(CategoryResponse::from)
                .orElseThrow(() -> new RuntimeException("Category not found: " + id));
    }

    @Transactional
    public CategoryResponse create(CategoryRequest request) {
        if (categoryRepository.existsByName(request.getName())) {
            throw new IllegalArgumentException("Category name already exists");
        }
        IssueCategory cat = new IssueCategory();
        mapRequest(cat, request);
        return CategoryResponse.from(categoryRepository.save(cat));
    }

    @Transactional
    public CategoryResponse update(Long id, CategoryRequest request) {
        IssueCategory cat = categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found: " + id));
        mapRequest(cat, request);
        return CategoryResponse.from(categoryRepository.save(cat));
    }

    @Transactional
    public void toggleActive(Long id) {
        IssueCategory cat = categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found: " + id));
        cat.setActive(!cat.isActive());
        categoryRepository.save(cat);
    }

    private void mapRequest(IssueCategory cat, CategoryRequest req) {
        cat.setName(req.getName());
        cat.setDescription(req.getDescription());
        cat.setIconUrl(req.getIconUrl());
        cat.setColorHex(req.getColorHex() != null ? req.getColorHex() : "#3B82F6");
    }
}
