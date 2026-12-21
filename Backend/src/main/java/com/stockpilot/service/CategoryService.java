package com.stockpilot.service;

import com.stockpilot.dto.CategoryRequest;
import com.stockpilot.dto.CategoryResponse;
import com.stockpilot.entity.Category;
import com.stockpilot.exception.ConflictException;
import com.stockpilot.exception.DuplicateResourceException;
import com.stockpilot.exception.ResourceNotFoundException;
import com.stockpilot.repository.CategoryRepository;
import com.stockpilot.repository.ProductRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;

    public CategoryService(CategoryRepository categoryRepository, ProductRepository productRepository) {
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> findAll() {
        return categoryRepository.findAll(Sort.by(Sort.Direction.ASC, "name"))
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public CategoryResponse create(CategoryRequest request) {
        String name = request.name().trim();
        if (categoryRepository.existsByNameIgnoreCase(name)) {
            throw new DuplicateResourceException("Category '" + name + "' already exists.");
        }
        Category category = new Category(name, normalize(request.description()));
        return toResponse(categoryRepository.save(category));
    }

    @Transactional
    public CategoryResponse update(Long id, CategoryRequest request) {
        Category category = findEntity(id);
        String name = request.name().trim();
        if (categoryRepository.existsByNameIgnoreCaseAndIdNot(name, id)) {
            throw new DuplicateResourceException("Category '" + name + "' already exists.");
        }
        category.setName(name);
        category.setDescription(normalize(request.description()));
        return toResponse(categoryRepository.save(category));
    }

    @Transactional
    public void delete(Long id) {
        Category category = findEntity(id);
        if (productRepository.existsByCategoryId(id)) {
            throw new ConflictException("Cannot delete category '" + category.getName() + "' because products reference it.");
        }
        categoryRepository.delete(category);
    }

    @Transactional(readOnly = true)
    public Category findEntity(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + id));
    }

    private CategoryResponse toResponse(Category category) {
        long count = productRepository.countByCategoryId(category.getId());
        return new CategoryResponse(
                category.getId(),
                category.getName(),
                category.getDescription(),
                count,
                category.getCreatedAt(),
                category.getUpdatedAt()
        );
    }

    private String normalize(String value) {
        return value == null ? null : value.trim();
    }
}
