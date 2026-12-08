import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Book } from '../../models/book.model';
import { Category } from '../../models/category.model';
import { BookService } from '../../services/book.service';
import { CategoryService } from '../../services/category.service';

@Component({
  selector: 'app-book-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './book-list.component.html',
  styleUrl: './book-list.component.css'
})
export class BookListComponent implements OnInit {

  allBooks: Book[] = [];
  books: Book[] = [];
  categories: Category[] = [];

  // Search & Filter
  keyword: string = '';
  selectedCategoryId?: number;

  // Pagination
  currentPage: number = 0;
  pageSize: number = 10;
  totalElements: number = 0;
  totalPages: number = 0;

  successMessage: string = '';
  errorMessage: string = '';

  constructor(
    private bookService: BookService,
    private categoryService: CategoryService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadCategories();
    this.loadBooks();
  }

  loadCategories(): void {
    this.categoryService.getAllCategories().subscribe({
      next: (data) => {
        this.categories = data || [];
        this.cdr.markForCheck();
      },
      error: () => {
        console.error('Failed to load categories for filter.');
      }
    });
  }

  loadBooks(): void {
    this.bookService.getAllBooks().subscribe({
      next: (data: Book[]) => {
        this.allBooks = data || [];
        this.applyFilter();
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.errorMessage = 'Failed to load books.';
        this.cdr.markForCheck();
        console.error(err);
      }
    });
  }

  applyFilter(): void {
    let filtered = [...this.allBooks];

    if (this.keyword && this.keyword.trim()) {
      const kw = this.keyword.toLowerCase().trim();
      filtered = filtered.filter(b =>
        (b.title && b.title.toLowerCase().includes(kw)) ||
        (b.isbn && b.isbn.toLowerCase().includes(kw)) ||
        (b.authorName && b.authorName.toLowerCase().includes(kw))
      );
    }

    if (this.selectedCategoryId) {
      filtered = filtered.filter(b => b.categoryId === Number(this.selectedCategoryId));
    }

    this.totalElements = filtered.length;
    this.totalPages = Math.ceil(this.totalElements / this.pageSize);
    if (this.currentPage >= this.totalPages && this.totalPages > 0) {
      this.currentPage = this.totalPages - 1;
    }

    const start = this.currentPage * this.pageSize;
    this.books = filtered.slice(start, start + this.pageSize);
    this.cdr.markForCheck();
  }

  onSearch(): void {
    this.currentPage = 0;
    this.applyFilter();
  }

  onCategoryFilter(): void {
    this.currentPage = 0;
    this.applyFilter();
  }

  clearFilters(): void {
    this.keyword = '';
    this.selectedCategoryId = undefined;
    this.currentPage = 0;
    this.applyFilter();
  }

  goToPage(page: number): void {
    if (page >= 0 && page < this.totalPages) {
      this.currentPage = page;
      this.applyFilter();
    }
  }

  deleteBook(id: number, title: string): void {
    if (confirm(`Are you sure you want to delete "${title}"?`)) {
      this.bookService.deleteBook(id).subscribe({
        next: () => {
          this.successMessage = `Book "${title}" deleted successfully.`;
          this.errorMessage = '';
          this.loadBooks();
          this.cdr.markForCheck();
          setTimeout(() => {
            this.successMessage = '';
            this.cdr.markForCheck();
          }, 4000);
        },
        error: (err) => {
          this.errorMessage = err.error?.message || 'Failed to delete book.';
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

  getPageNumbers(): number[] {
    const pages: number[] = [];
    const start = Math.max(0, this.currentPage - 2);
    const end = Math.min(this.totalPages - 1, this.currentPage + 2);
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  }
}
