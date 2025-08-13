import { Component } from '@angular/core';

@Component({
  selector: 'app-dashboard',
  template: `
    <div class="dashboard-container">
      <h1>Dashboard</h1>
      <div class="dashboard-grid">
        <mat-card class="dashboard-card">
          <mat-card-header>
            <mat-card-title>Total Products</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="metric-value">1,250</div>
          </mat-card-content>
        </mat-card>

        <mat-card class="dashboard-card">
          <mat-card-header>
            <mat-card-title>Total Value</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="metric-value">$1,250,000</div>
          </mat-card-content>
        </mat-card>

        <mat-card class="dashboard-card">
          <mat-card-header>
            <mat-card-title>Low Stock Items</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="metric-value warning">15</div>
          </mat-card-content>
        </mat-card>

        <mat-card class="dashboard-card">
          <mat-card-header>
            <mat-card-title>Pending Orders</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="metric-value">8</div>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      padding: 20px;
    }
    
    .dashboard-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
      margin-top: 20px;
    }
    
    .dashboard-card {
      min-height: 150px;
    }
    
    .metric-value {
      font-size: 2rem;
      font-weight: bold;
      text-align: center;
      margin-top: 10px;
    }
    
    .warning {
      color: #f57c00;
    }
  `]
})
export class DashboardComponent {
  // Dashboard component logic will be added here
} 