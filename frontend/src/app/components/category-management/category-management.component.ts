import { Component, OnInit } from '@angular/core';
import { CategoryService } from '../../services/category.service';

@Component({
  selector: 'app-category-management',
  template: `
    <div class="admin-container">
      <h2>Category Dictionary Management</h2>
      <p class="admin-subtitle">Manage product categories for the e-commerce system</p>
      
      <!-- Search and Add Section -->
      <div class="controls-section">
        <div class="search-box">
          <input 
            [(ngModel)]="searchTerm" 
            (input)="filterCategories()"
            placeholder="Search categories..." 
            class="search-input"
          />
        </div>
        <button 
          (click)="showAddForm = !showAddForm" 
          class="add-btn"
          [class.active]="showAddForm"
        >
          {{ showAddForm ? 'Cancel' : 'Add Category' }}
        </button>
      </div>

      <!-- Add Category Form -->
      <div *ngIf="showAddForm" class="form-section">
        <h3>Add New Category</h3>
        <div class="form-grid">
          <div class="form-group">
            <label>Category Name *</label>
            <input 
              [(ngModel)]="newCategory.name" 
              placeholder="Enter category name"
              class="form-input"
              [class.error]="nameError"
            />
            <span *ngIf="nameError" class="error-message">{{ nameError }}</span>
          </div>
          
          <div class="form-group">
            <label>Description</label>
            <textarea 
              [(ngModel)]="newCategory.description" 
              placeholder="Enter category description"
              class="form-textarea"
            ></textarea>
          </div>
          
          <div class="form-group">
            <label>Parent Category</label>
            <select [(ngModel)]="newCategory.parentId" class="form-select">
              <option value="">No Parent (Root Category)</option>
              <option *ngFor="let cat of categories" [value]="cat.id">
                {{ cat.name }}
              </option>
            </select>
          </div>
          
          <div class="form-group">
            <label>Sort Order</label>
            <input 
              [(ngModel)]="newCategory.sortOrder" 
              type="number" 
              placeholder="0"
              class="form-input"
            />
          </div>
        </div>
        
        <div class="form-actions">
          <button (click)="addCategory()" class="save-btn" [disabled]="!isValidForm()">
            Save Category
          </button>
          <button (click)="cancelAdd()" class="cancel-btn">Cancel</button>
        </div>
      </div>

      <!-- Categories Table -->
      <div class="table-section">
        <h3>Categories ({{ filteredCategories.length }})</h3>
        <table class="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Description</th>
              <th>Parent</th>
              <th>Sort Order</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let category of filteredCategories">
              <!-- Display Mode -->
              <td *ngIf="editCategoryId !== category.id" class="category-name">
                {{ category.name }}
              </td>
              <td *ngIf="editCategoryId !== category.id" class="category-desc">
                {{ category.description || 'No description' }}
              </td>
              <td *ngIf="editCategoryId !== category.id">
                {{ getParentName(category.parentId) || 'Root' }}
              </td>
              <td *ngIf="editCategoryId !== category.id">
                {{ category.sortOrder || 0 }}
              </td>
              <td *ngIf="editCategoryId !== category.id">
                <span class="status-badge" [class.active]="category.isActive">
                  {{ category.isActive ? 'Active' : 'Inactive' }}
                </span>
              </td>
              
              <!-- Edit Mode -->
              <td *ngIf="editCategoryId === category.id">
                <input [(ngModel)]="editCategory.name" class="edit-input" />
              </td>
              <td *ngIf="editCategoryId === category.id">
                <textarea [(ngModel)]="editCategory.description" class="edit-textarea"></textarea>
              </td>
              <td *ngIf="editCategoryId === category.id">
                <select [(ngModel)]="editCategory.parentId" class="edit-select">
                  <option value="">No Parent</option>
                  <option *ngFor="let cat of categories" [value]="cat.id" [disabled]="cat.id === category.id">
                    {{ cat.name }}
                  </option>
                </select>
              </td>
              <td *ngIf="editCategoryId === category.id">
                <input [(ngModel)]="editCategory.sortOrder" type="number" class="edit-input" />
              </td>
              <td *ngIf="editCategoryId === category.id">
                <select [(ngModel)]="editCategory.isActive" class="edit-select">
                  <option [value]="true">Active</option>
                  <option [value]="false">Inactive</option>
                </select>
              </td>
              
              <td class="actions">
                <button *ngIf="editCategoryId !== category.id" 
                        (click)="startEdit(category)" 
                        class="edit-btn">
                  Edit
                </button>
                <button *ngIf="editCategoryId === category.id" 
                        (click)="saveEdit(category.id)" 
                        class="save-btn"
                        [disabled]="!isValidEditForm()">
                  Save
                </button>
                <button *ngIf="editCategoryId === category.id" 
                        (click)="cancelEdit()" 
                        class="cancel-btn">
                  Cancel
                </button>
                <button (click)="deleteCategory(category.id)" 
                        class="delete-btn"
                        [disabled]="hasProducts(category.id)">
                  Delete
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Success/Error Messages -->
      <div *ngIf="message" class="message" [class.success]="messageType === 'success'" [class.error]="messageType === 'error'">
        {{ message }}
      </div>
    </div>
  `,
  styles: [`
    .admin-container {
      padding: 20px;
      max-width: 1200px;
      margin: 0 auto;
    }
    
    .admin-subtitle {
      color: #666;
      margin-bottom: 20px;
    }
    
    .controls-section {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      gap: 20px;
    }
    
    .search-box {
      flex: 1;
    }
    
    .search-input {
      width: 100%;
      padding: 10px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 14px;
    }
    
    .add-btn {
      padding: 10px 20px;
      background: #007bff;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 14px;
    }
    
    .add-btn:hover {
      background: #0056b3;
    }
    
    .add-btn.active {
      background: #dc3545;
    }
    
    .form-section {
      background: #f8f9fa;
      padding: 20px;
      border-radius: 8px;
      margin-bottom: 20px;
    }
    
    .form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      margin-bottom: 20px;
    }
    
    .form-group {
      display: flex;
      flex-direction: column;
    }
    
    .form-group label {
      margin-bottom: 5px;
      font-weight: 500;
    }
    
    .form-input, .form-textarea, .form-select {
      padding: 8px 12px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 14px;
    }
    
    .form-textarea {
      resize: vertical;
      min-height: 80px;
    }
    
    .form-input.error {
      border-color: #dc3545;
    }
    
    .error-message {
      color: #dc3545;
      font-size: 12px;
      margin-top: 5px;
    }
    
    .form-actions {
      display: flex;
      gap: 10px;
    }
    
    .save-btn {
      padding: 8px 16px;
      background: #28a745;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
    }
    
    .save-btn:disabled {
      background: #6c757d;
      cursor: not-allowed;
    }
    
    .cancel-btn {
      padding: 8px 16px;
      background: #6c757d;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
    }
    
    .table-section {
      background: white;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    
    .admin-table {
      width: 100%;
      border-collapse: collapse;
    }
    
    .admin-table th {
      background: #f8f9fa;
      padding: 12px;
      text-align: left;
      font-weight: 600;
      border-bottom: 2px solid #dee2e6;
    }
    
    .admin-table td {
      padding: 12px;
      border-bottom: 1px solid #dee2e6;
      vertical-align: top;
    }
    
    .category-name {
      font-weight: 500;
    }
    
    .category-desc {
      color: #666;
      max-width: 200px;
    }
    
    .status-badge {
      padding: 4px 8px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 500;
    }
    
    .status-badge.active {
      background: #d4edda;
      color: #155724;
    }
    
    .status-badge:not(.active) {
      background: #f8d7da;
      color: #721c24;
    }
    
    .edit-input, .edit-textarea, .edit-select {
      width: 100%;
      padding: 6px 8px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 14px;
    }
    
    .edit-textarea {
      resize: vertical;
      min-height: 60px;
    }
    
    .actions {
      display: flex;
      gap: 5px;
      flex-wrap: wrap;
    }
    
    .edit-btn {
      padding: 4px 8px;
      background: #ffc107;
      color: #212529;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 12px;
    }
    
    .delete-btn {
      padding: 4px 8px;
      background: #dc3545;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 12px;
    }
    
    .delete-btn:disabled {
      background: #6c757d;
      cursor: not-allowed;
    }
    
    .message {
      padding: 12px;
      border-radius: 4px;
      margin-top: 20px;
    }
    
    .message.success {
      background: #d4edda;
      color: #155724;
      border: 1px solid #c3e6cb;
    }
    
    .message.error {
      background: #f8d7da;
      color: #721c24;
      border: 1px solid #f5c6cb;
    }
  `]
})
export class CategoryManagementComponent implements OnInit {
  categories: any[] = [];
  filteredCategories: any[] = [];
  searchTerm: string = '';
  showAddForm = false;
  newCategory: any = { 
    name: '', 
    description: '', 
    parentId: '', 
    sortOrder: 0,
    isActive: true 
  };
  editCategoryId: number | null = null;
  editCategory: any = { 
    name: '', 
    description: '', 
    parentId: '', 
    sortOrder: 0,
    isActive: true 
  };
  message: string = '';
  messageType: 'success' | 'error' = 'success';
  nameError: string = '';

  constructor(private categoryService: CategoryService) {}

  ngOnInit() {
    this.loadCategories();
  }

  loadCategories() {
    this.categoryService.getCategories().subscribe({
      next: (data) => {
        this.categories = data;
        this.filterCategories();
      },
      error: (error) => {
        this.showMessage('Error loading categories', 'error');
      }
    });
  }

  filterCategories() {
    if (!this.searchTerm) {
      this.filteredCategories = [...this.categories];
    } else {
      this.filteredCategories = this.categories.filter(cat =>
        cat.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        (cat.description && cat.description.toLowerCase().includes(this.searchTerm.toLowerCase()))
      );
    }
  }

  getParentName(parentId: number) {
    if (!parentId) return null;
    const parent = this.categories.find(c => c.id === parentId);
    return parent ? parent.name : null;
  }

  hasProducts(categoryId: number): boolean {
    // This would need to be implemented with actual product data
    // For now, we'll assume categories with children cannot be deleted
    return this.categories.some(cat => cat.parentId === categoryId);
  }

  isValidForm(): boolean {
    this.nameError = '';
    if (!this.newCategory.name || this.newCategory.name.trim().length < 2) {
      this.nameError = 'Category name must be at least 2 characters long';
      return false;
    }
    if (this.newCategory.name.length > 100) {
      this.nameError = 'Category name cannot exceed 100 characters';
      return false;
    }
    return true;
  }

  isValidEditForm(): boolean {
    return this.editCategory.name && this.editCategory.name.trim().length >= 2;
  }

  addCategory() {
    if (!this.isValidForm()) return;

    const categoryData = {
      name: this.newCategory.name.trim(),
      description: this.newCategory.description.trim(),
      parentId: this.newCategory.parentId || null,
      sortOrder: this.newCategory.sortOrder || 0,
      isActive: this.newCategory.isActive
    };

    this.categoryService.createCategory(categoryData).subscribe({
      next: () => {
        this.showMessage('Category created successfully', 'success');
        this.cancelAdd();
        this.loadCategories();
      },
      error: (error) => {
        this.showMessage('Error creating category: ' + (error.error || 'Unknown error'), 'error');
      }
    });
  }

  cancelAdd() {
    this.showAddForm = false;
    this.newCategory = { 
      name: '', 
      description: '', 
      parentId: '', 
      sortOrder: 0,
      isActive: true 
    };
    this.nameError = '';
  }

  startEdit(category: any) {
    this.editCategoryId = category.id;
    this.editCategory = {
      name: category.name,
      description: category.description || '',
      parentId: category.parentId || '',
      sortOrder: category.sortOrder || 0,
      isActive: category.isActive
    };
  }

  saveEdit(id: number) {
    if (!this.isValidEditForm()) return;

    const categoryData = {
      name: this.editCategory.name.trim(),
      description: this.editCategory.description.trim(),
      parentId: this.editCategory.parentId || null,
      sortOrder: this.editCategory.sortOrder || 0,
      isActive: this.editCategory.isActive
    };

    this.categoryService.updateCategory(id, categoryData).subscribe({
      next: () => {
        this.showMessage('Category updated successfully', 'success');
        this.cancelEdit();
        this.loadCategories();
      },
      error: (error) => {
        this.showMessage('Error updating category: ' + (error.error || 'Unknown error'), 'error');
      }
    });
  }

  cancelEdit() {
    this.editCategoryId = null;
    this.editCategory = { 
      name: '', 
      description: '', 
      parentId: '', 
      sortOrder: 0,
      isActive: true 
    };
  }

  deleteCategory(id: number) {
    if (this.hasProducts(id)) {
      this.showMessage('Cannot delete category with subcategories', 'error');
      return;
    }

    if (confirm('Are you sure you want to delete this category? This action cannot be undone.')) {
      this.categoryService.deleteCategory(id).subscribe({
        next: () => {
          this.showMessage('Category deleted successfully', 'success');
          this.loadCategories();
        },
        error: (error) => {
          this.showMessage('Error deleting category: ' + (error.error || 'Unknown error'), 'error');
        }
      });
    }
  }

  showMessage(message: string, type: 'success' | 'error') {
    this.message = message;
    this.messageType = type;
    setTimeout(() => {
      this.message = '';
    }, 5000);
  }
} 