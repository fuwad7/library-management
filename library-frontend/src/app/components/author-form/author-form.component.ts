import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { AuthorService } from '../../services/author.service';

@Component({
  selector: 'app-author-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './author-form.component.html',
  styleUrl: './author-form.component.css'
})
export class AuthorFormComponent implements OnInit {

  authorForm!: FormGroup;
  isEditMode: boolean = false;
  authorId?: number;
  pageTitle: string = 'Add Author';
  successMessage: string = '';
  errorMessage: string = '';

  constructor(
    private fb: FormBuilder,
    private authorService: AuthorService,
    private router: Router,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.authorForm = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(100)]],
      email: ['', [Validators.maxLength(150)]],
      biography: ['', [Validators.maxLength(255)]]
    });

    const id = this.route.snapshot.params['id'];
    if (id) {
      this.isEditMode = true;
      this.authorId = +id;
      this.pageTitle = 'Edit Author';
      this.loadAuthor(this.authorId);
    }
  }

  loadAuthor(id: number): void {
    this.authorService.getAuthorById(id).subscribe({
      next: (author) => {
        this.authorForm.patchValue({
          name: author.name,
          email: author.email,
          biography: author.biography
        });
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Failed to load author details.';
        this.cdr.markForCheck();
      }
    });
  }

  onSubmit(): void {
    if (this.authorForm.invalid) {
      this.authorForm.markAllAsTouched();
      return;
    }

    const authorData = this.authorForm.value;

    if (this.isEditMode && this.authorId) {
      this.authorService.updateAuthor(this.authorId, authorData).subscribe({
        next: () => {
          this.router.navigate(['/authors']);
        },
        error: (err) => {
          this.errorMessage = err.error?.message || err.error?.fieldErrors?.email || 'Failed to update author.';
          this.cdr.markForCheck();
          setTimeout(() => {
            this.errorMessage = '';
            this.cdr.markForCheck();
          }, 5000);
        }
      });
    } else {
      this.authorService.createAuthor(authorData).subscribe({
        next: () => {
          this.router.navigate(['/authors']);
        },
        error: (err) => {
          this.errorMessage = err.error?.message || err.error?.fieldErrors?.email || 'Failed to create author.';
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
