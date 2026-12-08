import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Author } from '../../models/author.model';
import { AuthorService } from '../../services/author.service';

@Component({
  selector: 'app-author-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './author-list.component.html',
  styleUrl: './author-list.component.css'
})
export class AuthorListComponent implements OnInit {

  authors: Author[] = [];
  successMessage: string = '';
  errorMessage: string = '';

  constructor(
    private authorService: AuthorService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadAuthors();
  }

  loadAuthors(): void {
    this.authorService.getAllAuthors().subscribe({
      next: (data) => {
        this.authors = data || [];
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.errorMessage = 'Failed to load authors.';
        this.cdr.markForCheck();
        console.error(err);
      }
    });
  }

  deleteAuthor(id: number, name: string): void {
    if (confirm(`Are you sure you want to delete author "${name}"?`)) {
      this.authorService.deleteAuthor(id).subscribe({
        next: () => {
          this.successMessage = `Author "${name}" deleted successfully.`;
          this.errorMessage = '';
          this.loadAuthors();
          this.cdr.markForCheck();
          setTimeout(() => {
            this.successMessage = '';
            this.cdr.markForCheck();
          }, 4000);
        },
        error: (err) => {
          this.errorMessage = err.error?.message || 'Failed to delete author. They may have associated books.';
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
