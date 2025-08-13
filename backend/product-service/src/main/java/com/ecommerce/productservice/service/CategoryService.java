package com.ecommerce.productservice.service;

import com.ecommerce.productservice.entity.Category;
import com.ecommerce.productservice.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public List<Category> getAllCategories() {
        log.info("Fetching all active categories");
        return categoryRepository.findAllActiveOrdered();
    }

    public Optional<Category> getCategoryById(Long id) {
        log.info("Fetching category with id: {}", id);
        return categoryRepository.findById(id);
    }

    public Optional<Category> getCategoryByName(String name) {
        log.info("Fetching category with name: {}", name);
        return categoryRepository.findByName(name);
    }

    public Category createCategory(Category category) {
        log.info("Creating new category: {}", category.getName());
        
        if (categoryRepository.existsByName(category.getName())) {
            throw new RuntimeException("Category with name '" + category.getName() + "' already exists");
        }
        
        if (category.getParentId() != null) {
            Optional<Category> parentCategory = categoryRepository.findById(category.getParentId());
            if (parentCategory.isEmpty()) {
                throw new RuntimeException("Parent category not found with id: " + category.getParentId());
            }
        }
        
        return categoryRepository.save(category);
    }

    public Category updateCategory(Long id, Category categoryDetails) {
        log.info("Updating category with id: {}", id);
        
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found with id: " + id));
        
        if (!category.getName().equals(categoryDetails.getName()) && 
            categoryRepository.existsByName(categoryDetails.getName())) {
            throw new RuntimeException("Category with name '" + categoryDetails.getName() + "' already exists");
        }
        
        category.setName(categoryDetails.getName());
        category.setDescription(categoryDetails.getDescription());
        category.setIsActive(categoryDetails.getIsActive());
        category.setParentId(categoryDetails.getParentId());
        category.setSortOrder(categoryDetails.getSortOrder());
        
        return categoryRepository.save(category);
    }

    public void deleteCategory(Long id) {
        log.info("Deleting category with id: {}", id);
        
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found with id: " + id));
        
        // Check if category has children
        long childCount = categoryRepository.countByParentId(id);
        if (childCount > 0) {
            throw new RuntimeException("Cannot delete category with child categories. Please delete child categories first.");
        }
        
        // Check if category has products (this would require product repository)
        // For now, we'll just deactivate the category
        category.setIsActive(false);
        categoryRepository.save(category);
    }

    public List<Category> getSubcategories(Long parentId) {
        log.info("Fetching subcategories for parent id: {}", parentId);
        return categoryRepository.findByParentId(parentId);
    }

    public List<Category> getRootCategories() {
        log.info("Fetching root categories");
        return categoryRepository.findByParentIdIsNull();
    }

    public List<Category> searchCategories(String keyword) {
        log.info("Searching categories with keyword: {}", keyword);
        return categoryRepository.searchByName(keyword);
    }

    public boolean categoryExists(Long id) {
        return categoryRepository.existsById(id);
    }
} 