import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { BookService } from '../../services/book.service';
import { AuthorService } from '../../services/author.service';
import { CategoryService } from '../../services/category.service';
import { Author } from '../../models/author.model';
import { Category } from '../../models/category.model';

@Component({
  selector: 'app-book-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './book-form.component.html',
  styleUrl: './book-form.component.css'
})
export class BookFormComponent implements OnInit {

  bookForm!: FormGroup;
  authors: Author[] = [];
  categories: Category[] = [];
  isEditMode: boolean = false;
  bookId?: number;
  pageTitle: string = 'Add Book';
  errorMessage: string = '';

  constructor(
    private fb: FormBuilder,
    private bookService: BookService,
    private authorService: AuthorService,
    private categoryService: CategoryService,
    private router: Router,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.bookForm = this.fb.group({
      isbn: ['', [Validators.required, Validators.maxLength(20)]],
      title: ['', [Validators.required, Validators.maxLength(200)]],
      publisher: ['', [Validators.maxLength(100)]],
      publishedYear: [null],
      totalCopies: [null, [Validators.min(0)]],
      authorId: [null, [Validators.required]],
      categoryId: [null, [Validators.required]]
    });

    this.loadAuthors();
    this.loadCategories();

    const id = this.route.snapshot.params['id'];
    if (id) {
      this.isEditMode = true;
      this.bookId = +id;
      this.pageTitle = 'Edit Book';
      this.loadBook(this.bookId);
    }
  }

  loadAuthors(): void {
    this.authorService.getAllAuthors().subscribe({
      next: (data) => {
        this.authors = data || [];
        this.cdr.markForCheck();
      },
      error: () => {
        console.error('Failed to load authors.');
        this.cdr.markForCheck();
      }
    });
  }

  loadCategories(): void {
    this.categoryService.getAllCategories().subscribe({
      next: (data) => {
        this.categories = data || [];
        this.cdr.markForCheck();
      },
      error: () => {
        console.error('Failed to load categories.');
        this.cdr.markForCheck();
      }
    });
  }

  loadBook(id: number): void {
    this.bookService.getBookById(id).subscribe({
      next: (book) => {
        this.bookForm.patchValue({
          isbn: book.isbn,
          title: book.title,
          publisher: book.publisher,
          publishedYear: book.publishedYear,
          totalCopies: book.totalCopies,
          authorId: book.authorId,
          categoryId: book.categoryId
        });
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Failed to load book details.';
        this.cdr.markForCheck();
      }
    });
  }

  onSubmit(): void {
    if (this.bookForm.invalid) {
      this.bookForm.markAllAsTouched();
      return;
    }

    const bookData = this.bookForm.value;

    if (this.isEditMode && this.bookId) {
      this.bookService.updateBook(this.bookId, bookData).subscribe({
        next: () => {
          this.router.navigate(['/books']);
        },
        error: (err) => {
          this.errorMessage = err.error?.message || this.extractFieldErrors(err) || 'Failed to update book.';
          this.cdr.markForCheck();
          setTimeout(() => {
            this.errorMessage = '';
            this.cdr.markForCheck();
          }, 5000);
        }
      });
    } else {
      this.bookService.createBook(bookData).subscribe({
        next: () => {
          this.router.navigate(['/books']);
        },
        error: (err) => {
          this.errorMessage = err.error?.message || this.extractFieldErrors(err) || 'Failed to create book.';
          this.cdr.markForCheck();
          setTimeout(() => {
            this.errorMessage = '';
            this.cdr.markForCheck();
          }, 5000);
        }
      });
    }
  }

  private extractFieldErrors(err: any): string {
    if (err.error?.fieldErrors) {
      return Object.values(err.error.fieldErrors).join('. ');
    }
    return '';
  }
}
