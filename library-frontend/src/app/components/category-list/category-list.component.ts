import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Category } from '../../models/category.model';
import { CategoryService } from '../../services/category.service';

@Component({
  selector: 'app-category-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './category-list.component.html',
  styleUrl: './category-list.component.css'
})
export class CategoryListComponent implements OnInit {

  categories: Category[] = [];
  successMessage: string = '';
  errorMessage: string = '';

  constructor(
    private categoryService: CategoryService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.categoryService.getAllCategories().subscribe({
      next: (data) => {
        this.categories = data || [];
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.errorMessage = 'Failed to load categories.';
        this.cdr.markForCheck();
        console.error(err);
      }
    });
  }

  deleteCategory(id: number, name: string): void {
    if (confirm(`Are you sure you want to delete category "${name}"?`)) {
      this.categoryService.deleteCategory(id).subscribe({
        next: () => {
          this.successMessage = `Category "${name}" deleted successfully.`;
          this.errorMessage = '';
          this.loadCategories();
          this.cdr.markForCheck();
          setTimeout(() => {
            this.successMessage = '';
            this.cdr.markForCheck();
          }, 4000);
        },
        error: (err) => {
          this.errorMessage = err.error?.message || 'Failed to delete category. It may have associated books.';
          this.successMessage = '';
          this.cdr.markForCheck();
          setTimeout(() => {
            this.errorMessage = '';
            this.cdr.markForCheck();
          }, 5000);
        }
      });
    }
  }
}
