import { Component, OnInit } from '@angular/core';
import { ProductService, Product, PaginatedResponse } from '../../services/product.service';
import { CategoryService, Category } from '../../services/category.service';

@Component({
  selector: 'app-product-management',
  template: `
    <div class="admin-container">
      <h2>Product Management</h2>
      <p class="admin-subtitle">Manage products and inventory for the e-commerce system</p>
      
      <!-- Search and Filter Section -->
      <div class="controls-section">
        <div class="search-box">
          <input 
            [(ngModel)]="searchTerm" 
            (input)="loadProducts()"
            placeholder="Search products by name or description..." 
            class="search-input"
          />
        </div>
        <div class="filter-box">
          <select [(ngModel)]="filterCategoryId" (change)="loadProducts()" class="filter-select">
            <option value="">All Categories</option>
            <option *ngFor="let cat of categories" [value]="cat.id">{{ cat.name }}</option>
          </select>
        </div>
        <button 
          (click)="showAddModal = true" 
          class="add-btn"
        >
          Add Product
        </button>
      </div>

      <!-- Loading State -->
      <div *ngIf="loading" class="loading-section">
        <p>Loading products...</p>
      </div>

      <!-- Products Table -->
      <div *ngIf="!loading" class="table-section">
        <h3>Products ({{ totalItems }})</h3>
        
        <!-- Empty State -->
        <div *ngIf="products.length === 0" class="empty-state">
          <p>No products found. Create your first product to get started!</p>
        </div>
        
        <table *ngIf="products.length > 0" class="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>SKU</th>
              <th>Price</th>
              <th>Category</th>
              <th>Description</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let product of products">
              <td class="product-name">{{ product.name }}</td>
              <td class="product-sku">{{ product.sku }}</td>
              <td class="product-price">${{ product.price }}</td>
              <td>{{ getCategoryName(product.category?.id) }}</td>
              <td class="product-desc">{{ product.description || 'No description' }}</td>
              <td>
                <span class="status-badge" [class.active]="product.isActive">
                  {{ product.isActive ? 'Active' : 'Inactive' }}
                </span>
              </td>
              <td class="actions">
                <button (click)="startEditProduct(product)" class="edit-btn">
                  Edit
                </button>
                <button (click)="deleteProduct(product.id!)" class="delete-btn">
                  Delete
                </button>
              </td>
            </tr>
          </tbody>
        </table>
        
        <!-- Pagination -->
        <div *ngIf="products.length > 0" class="pagination-section">
          <div class="pagination-info">
            Showing {{ startItem + 1 }}-{{ endItem }} of {{ totalItems }} products
          </div>
          <div class="pagination-controls">
            <button 
              (click)="previousPage()" 
              [disabled]="currentPage === 0"
              class="pagination-btn"
            >
              Previous
            </button>
            <span class="page-info">Page {{ currentPage + 1 }} of {{ totalPages }}</span>
            <button 
              (click)="nextPage()" 
              [disabled]="currentPage >= totalPages - 1"
              class="pagination-btn"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      <!-- Add Product Modal -->
      <div *ngIf="showAddModal" class="modal-overlay" (click)="closeModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>Add New Product</h3>
            <button (click)="closeModal()" class="close-btn">&times;</button>
          </div>
          <div class="modal-body">
            <div class="form-grid">
              <div class="form-group">
                <label>Product Name *</label>
                <input 
                  [(ngModel)]="newProduct.name" 
                  placeholder="Enter product name"
                  class="form-input"
                  [class.error]="nameError"
                />
                <span *ngIf="nameError" class="error-message">{{ nameError }}</span>
              </div>
              
              <div class="form-group">
                <label>SKU *</label>
                <input 
                  [(ngModel)]="newProduct.sku" 
                  placeholder="Enter SKU"
                  class="form-input"
                  [class.error]="skuError"
                />
                <span *ngIf="skuError" class="error-message">{{ skuError }}</span>
              </div>
              
              <div class="form-group">
                <label>Price *</label>
                <input 
                  [(ngModel)]="newProduct.price" 
                  type="number" 
                  step="0.01"
                  placeholder="0.00"
                  class="form-input"
                  [class.error]="priceError"
                />
                <span *ngIf="priceError" class="error-message">{{ priceError }}</span>
              </div>
              
              <div class="form-group">
                <label>Category *</label>
                <select [(ngModel)]="newProduct.categoryId" class="form-select" [class.error]="categoryError">
                  <option value="">Select Category</option>
                  <option *ngFor="let cat of categories" [value]="cat.id">{{ cat.name }}</option>
                </select>
                <span *ngIf="categoryError" class="error-message">{{ categoryError }}</span>
              </div>
              
              <div class="form-group full-width">
                <label>Description</label>
                <textarea 
                  [(ngModel)]="newProduct.description" 
                  placeholder="Enter product description"
                  class="form-textarea"
                ></textarea>
              </div>
              
              <div class="form-group">
                <label>Cost Price</label>
                <input 
                  [(ngModel)]="newProduct.costPrice" 
                  type="number" 
                  step="0.01"
                  placeholder="0.00"
                  class="form-input"
                />
              </div>
              
              <div class="form-group">
                <label>Weight (kg)</label>
                <input 
                  [(ngModel)]="newProduct.weight" 
                  type="number" 
                  step="0.01"
                  placeholder="0.00"
                  class="form-input"
                />
              </div>
              
              <div class="form-group">
                <label>Dimensions</label>
                <input 
                  [(ngModel)]="newProduct.dimensions" 
                  placeholder="L x W x H"
                  class="form-input"
                />
              </div>
              
              <div class="form-group">
                <label>Status</label>
                <select [(ngModel)]="newProduct.isActive" class="form-select">
                  <option [value]="true">Active</option>
                  <option [value]="false">Inactive</option>
                </select>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button (click)="addProduct()" class="save-btn" [disabled]="!isValidForm() || saving">
              {{ saving ? 'Saving...' : 'Save Product' }}
            </button>
            <button (click)="closeModal()" class="cancel-btn">Cancel</button>
          </div>
        </div>
      </div>

      <!-- Edit Product Modal -->
      <div *ngIf="showEditModal" class="modal-overlay" (click)="closeModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>Edit Product</h3>
            <button (click)="closeModal()" class="close-btn">&times;</button>
          </div>
          <div class="modal-body">
            <div class="form-grid">
              <div class="form-group">
                <label>Product Name *</label>
                <input 
                  [(ngModel)]="editProduct.name" 
                  placeholder="Enter product name"
                  class="form-input"
                  [class.error]="editNameError"
                />
                <span *ngIf="editNameError" class="error-message">{{ editNameError }}</span>
              </div>
              
              <div class="form-group">
                <label>SKU *</label>
                <input 
                  [(ngModel)]="editProduct.sku" 
                  placeholder="Enter SKU"
                  class="form-input"
                  [class.error]="editSkuError"
                />
                <span *ngIf="editSkuError" class="error-message">{{ editSkuError }}</span>
              </div>
              
              <div class="form-group">
                <label>Price *</label>
                <input 
                  [(ngModel)]="editProduct.price" 
                  type="number" 
                  step="0.01"
                  placeholder="0.00"
                  class="form-input"
                  [class.error]="editPriceError"
                />
                <span *ngIf="editPriceError" class="error-message">{{ editPriceError }}</span>
              </div>
              
              <div class="form-group">
                <label>Category *</label>
                <select [(ngModel)]="editProduct.categoryId" class="form-select" [class.error]="editCategoryError">
                  <option value="">Select Category</option>
                  <option *ngFor="let cat of categories" [value]="cat.id">{{ cat.name }}</option>
                </select>
                <span *ngIf="editCategoryError" class="error-message">{{ editCategoryError }}</span>
              </div>
              
              <div class="form-group full-width">
                <label>Description</label>
                <textarea 
                  [(ngModel)]="editProduct.description" 
                  placeholder="Enter product description"
                  class="form-textarea"
                ></textarea>
              </div>
              
              <div class="form-group">
                <label>Cost Price</label>
                <input 
                  [(ngModel)]="editProduct.costPrice" 
                  type="number" 
                  step="0.01"
                  placeholder="0.00"
                  class="form-input"
                />
              </div>
              
              <div class="form-group">
                <label>Weight (kg)</label>
                <input 
                  [(ngModel)]="editProduct.weight" 
                  type="number" 
                  step="0.01"
                  placeholder="0.00"
                  class="form-input"
                />
              </div>
              
              <div class="form-group">
                <label>Dimensions</label>
                <input 
                  [(ngModel)]="editProduct.dimensions" 
                  placeholder="L x W x H"
                  class="form-input"
                />
              </div>
              
              <div class="form-group">
                <label>Status</label>
                <select [(ngModel)]="editProduct.isActive" class="form-select">
                  <option [value]="true">Active</option>
                  <option [value]="false">Inactive</option>
                </select>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button (click)="saveEdit()" class="save-btn" [disabled]="!isValidEditForm() || saving">
              {{ saving ? 'Updating...' : 'Update Product' }}
            </button>
            <button (click)="closeModal()" class="cancel-btn">Cancel</button>
          </div>
        </div>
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
      max-width: 1400px;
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
      flex: 2;
    }
    
    .filter-box {
      flex: 1;
    }
    
    .search-input, .filter-select {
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
    
    .loading-section {
      text-align: center;
      padding: 40px;
      color: #666;
    }
    
    .empty-state {
      text-align: center;
      padding: 40px;
      color: #666;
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
    
    .product-name {
      font-weight: 500;
    }
    
    .product-sku {
      font-family: monospace;
      color: #666;
    }
    
    .product-price {
      font-weight: 600;
      color: #28a745;
    }
    
    .product-desc {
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
    
    .pagination-section {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px;
      background: #f8f9fa;
      border-top: 1px solid #dee2e6;
    }
    
    .pagination-info {
      color: #666;
      font-size: 14px;
    }
    
    .pagination-controls {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    
    .pagination-btn {
      padding: 6px 12px;
      background: #007bff;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 12px;
    }
    
    .pagination-btn:disabled {
      background: #6c757d;
      cursor: not-allowed;
    }
    
    .page-info {
      font-size: 14px;
      color: #666;
    }
    
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 1000;
    }
    
    .modal-content {
      background: white;
      border-radius: 8px;
      width: 90%;
      max-width: 800px;
      max-height: 90vh;
      overflow-y: auto;
    }
    
    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px;
      border-bottom: 1px solid #dee2e6;
    }
    
    .modal-header h3 {
      margin: 0;
    }
    
    .close-btn {
      background: none;
      border: none;
      font-size: 24px;
      cursor: pointer;
      color: #666;
    }
    
    .modal-body {
      padding: 20px;
    }
    
    .modal-footer {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      padding: 20px;
      border-top: 1px solid #dee2e6;
    }
    
    .form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
    }
    
    .form-group.full-width {
      grid-column: 1 / -1;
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
    
    .form-input.error, .form-select.error {
      border-color: #dc3545;
    }
    
    .error-message {
      color: #dc3545;
      font-size: 12px;
      margin-top: 5px;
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
export class ProductManagementComponent implements OnInit {
  products: Product[] = [];
  categories: Category[] = [];
  searchTerm: string = '';
  filterCategoryId: string = '';
  showAddModal = false;
  showEditModal = false;
  currentPage = 0;
  pageSize = 10;
  totalItems = 0;
  totalPages = 0;
  loading = false;
  saving = false;
  
  newProduct: any = {
    name: '', sku: '', price: '', categoryId: '', description: '',
    costPrice: '', weight: '', dimensions: '', isActive: true
  };
  
  editProduct: any = {
    name: '', sku: '', price: '', categoryId: '', description: '',
    costPrice: '', weight: '', dimensions: '', isActive: true
  };
  
  editProductId: number | null = null;
  message: string = '';
  messageType: 'success' | 'error' = 'success';
  
  // Validation errors
  nameError: string = '';
  skuError: string = '';
  priceError: string = '';
  categoryError: string = '';
  editNameError: string = '';
  editSkuError: string = '';
  editPriceError: string = '';
  editCategoryError: string = '';

  constructor(private productService: ProductService, private categoryService: CategoryService) {}

  ngOnInit() {
    this.loadCategories();
    this.loadProducts();
  }

  get startItem(): number {
    return this.currentPage * this.pageSize;
  }

  get endItem(): number {
    return Math.min(this.startItem + this.pageSize, this.totalItems);
  }

  loadCategories() {
    this.categoryService.getCategories().subscribe({
      next: (data) => {
        this.categories = data;
      },
      error: (error) => {
        this.showMessage('Error loading categories: ' + error.message, 'error');
      }
    });
  }

  loadProducts() {
    this.loading = true;
    const options: any = {
      page: this.currentPage,
      size: this.pageSize
    };
    
    if (this.filterCategoryId) options.categoryId = this.filterCategoryId;
    if (this.searchTerm) options.search = this.searchTerm;
    
    this.productService.getProducts(options).subscribe({
      next: (data) => {
        if (data && 'content' in data) {
          // Paginated response
          const paginatedData = data as PaginatedResponse<Product>;
          this.products = paginatedData.content;
          this.totalItems = paginatedData.totalElements;
          this.totalPages = paginatedData.totalPages;
        } else {
          // Non-paginated response
          this.products = data as Product[];
          this.totalItems = this.products.length;
          this.totalPages = Math.ceil(this.products.length / this.pageSize);
        }
        this.loading = false;
      },
      error: (error) => {
        this.showMessage('Error loading products: ' + error.message, 'error');
        this.loading = false;
      }
    });
  }

  getCategoryName(id: number) {
    const cat = this.categories.find(c => c.id === id);
    return cat ? cat.name : '';
  }

  previousPage() {
    if (this.currentPage > 0) {
      this.currentPage--;
      this.loadProducts();
    }
  }

  nextPage() {
    if (this.currentPage < this.totalPages - 1) {
      this.currentPage++;
      this.loadProducts();
    }
  }

  clearValidationErrors() {
    this.nameError = '';
    this.skuError = '';
    this.priceError = '';
    this.categoryError = '';
    this.editNameError = '';
    this.editSkuError = '';
    this.editPriceError = '';
    this.editCategoryError = '';
  }

  isValidForm(): boolean {
    this.clearValidationErrors();
    let isValid = true;

    if (!this.newProduct.name || this.newProduct.name.trim().length < 2) {
      this.nameError = 'Product name must be at least 2 characters long';
      isValid = false;
    }

    if (!this.newProduct.sku || this.newProduct.sku.trim().length < 3) {
      this.skuError = 'SKU must be at least 3 characters long';
      isValid = false;
    }

    if (!this.newProduct.price || parseFloat(this.newProduct.price) <= 0) {
      this.priceError = 'Price must be greater than 0';
      isValid = false;
    }

    if (!this.newProduct.categoryId) {
      this.categoryError = 'Please select a category';
      isValid = false;
    }

    return isValid;
  }

  isValidEditForm(): boolean {
    this.clearValidationErrors();
    let isValid = true;

    if (!this.editProduct.name || this.editProduct.name.trim().length < 2) {
      this.editNameError = 'Product name must be at least 2 characters long';
      isValid = false;
    }

    if (!this.editProduct.sku || this.editProduct.sku.trim().length < 3) {
      this.editSkuError = 'SKU must be at least 3 characters long';
      isValid = false;
    }

    if (!this.editProduct.price || parseFloat(this.editProduct.price) <= 0) {
      this.editPriceError = 'Price must be greater than 0';
      isValid = false;
    }

    if (!this.editProduct.categoryId) {
      this.editCategoryError = 'Please select a category';
      isValid = false;
    }

    return isValid;
  }

  addProduct() {
    if (!this.isValidForm()) return;

    this.saving = true;
    const productData: Product = {
      name: this.newProduct.name.trim(),
      sku: this.newProduct.sku.trim(),
      price: parseFloat(this.newProduct.price),
      description: this.newProduct.description.trim(),
      costPrice: this.newProduct.costPrice ? parseFloat(this.newProduct.costPrice) : undefined,
      weight: this.newProduct.weight ? parseFloat(this.newProduct.weight) : undefined,
      dimensions: this.newProduct.dimensions.trim(),
      isActive: this.newProduct.isActive,
      category: { id: this.newProduct.categoryId }
    };

    this.productService.createProduct(productData).subscribe({
      next: () => {
        this.showMessage('Product created successfully', 'success');
        this.closeModal();
        this.loadProducts();
        this.saving = false;
      },
      error: (error) => {
        this.showMessage('Error creating product: ' + error.message, 'error');
        this.saving = false;
      }
    });
  }

  startEditProduct(product: Product) {
    this.editProductId = product.id!;
    this.editProduct = {
      name: product.name,
      sku: product.sku,
      price: product.price,
      description: product.description || '',
      costPrice: product.costPrice || '',
      weight: product.weight || '',
      dimensions: product.dimensions || '',
      isActive: product.isActive,
      categoryId: product.category?.id
    };
    this.showEditModal = true;
  }

  saveEdit() {
    if (!this.isValidEditForm()) return;

    this.saving = true;
    const productData: Product = {
      name: this.editProduct.name.trim(),
      sku: this.editProduct.sku.trim(),
      price: parseFloat(this.editProduct.price),
      description: this.editProduct.description.trim(),
      costPrice: this.editProduct.costPrice ? parseFloat(this.editProduct.costPrice) : undefined,
      weight: this.editProduct.weight ? parseFloat(this.editProduct.weight) : undefined,
      dimensions: this.editProduct.dimensions.trim(),
      isActive: this.editProduct.isActive,
      category: { id: this.editProduct.categoryId }
    };

    this.productService.updateProduct(this.editProductId!, productData).subscribe({
      next: () => {
        this.showMessage('Product updated successfully', 'success');
        this.closeModal();
        this.loadProducts();
        this.saving = false;
      },
      error: (error) => {
        this.showMessage('Error updating product: ' + error.message, 'error');
        this.saving = false;
      }
    });
  }

  deleteProduct(id: number) {
    if (confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
      this.productService.deleteProduct(id).subscribe({
        next: () => {
          this.showMessage('Product deleted successfully', 'success');
          this.loadProducts();
        },
        error: (error) => {
          this.showMessage('Error deleting product: ' + error.message, 'error');
        }
      });
    }
  }

  closeModal() {
    this.showAddModal = false;
    this.showEditModal = false;
    this.editProductId = null;
    this.newProduct = {
      name: '', sku: '', price: '', categoryId: '', description: '',
      costPrice: '', weight: '', dimensions: '', isActive: true
    };
    this.editProduct = {
      name: '', sku: '', price: '', categoryId: '', description: '',
      costPrice: '', weight: '', dimensions: '', isActive: true
    };
    this.clearValidationErrors();
  }

  showMessage(message: string, type: 'success' | 'error') {
    this.message = message;
    this.messageType = type;
    setTimeout(() => {
      this.message = '';
    }, 5000);
  }
} 