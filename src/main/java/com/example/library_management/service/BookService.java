package com.example.library_management.service;

import com.example.library_management.dto.request.BookRequest;
import com.example.library_management.dto.response.BookResponse;
import com.example.library_management.entity.Author;
import com.example.library_management.entity.Book;
import com.example.library_management.entity.Category;
import com.example.library_management.exception.BusinessRuleException;
import com.example.library_management.exception.DuplicateResourceException;
import com.example.library_management.exception.ResourceNotFoundException;
import com.example.library_management.repository.AuthorRepository;
import com.example.library_management.repository.BookRepository;
import com.example.library_management.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BookService {

    private final BookRepository bookRepository;
    private final AuthorRepository authorRepository;
    private final CategoryRepository categoryRepository;

    public Page<BookResponse> searchBooks(String keyword, Long categoryId, Pageable pageable) {
        Page<Book> books = bookRepository.searchBooks(keyword, categoryId, pageable);
        return books.map(this::mapToResponse);
    }

    public List<BookResponse> getAllBooks() {
        return bookRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }
    public BookResponse getBookById(Long id) {
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book not found with id: " + id));
        return mapToResponse(book);
    }

    public BookResponse createBook(BookRequest request) {
        if (bookRepository.existsByIsbn(request.getIsbn())) {
            throw new DuplicateResourceException("A book with ISBN '" + request.getIsbn() + "' already exists");
        }

        validatePublishedYear(request.getPublishedYear());
        validateTotalCopies(request.getTotalCopies());

        Author author = authorRepository.findById(request.getAuthorId())
                .orElseThrow(() -> new ResourceNotFoundException("Author not found with id: " + request.getAuthorId()));

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + request.getCategoryId()));

        Book book = new Book();
        book.setIsbn(request.getIsbn());
        book.setTitle(request.getTitle());
        book.setPublisher(request.getPublisher());
        book.setPublishedYear(request.getPublishedYear());
        book.setTotalCopies(request.getTotalCopies());
        book.setAuthor(author);
        book.setCategory(category);

        Book saved = bookRepository.save(book);
        return mapToResponse(saved);
    }

    public BookResponse updateBook(Long id, BookRequest request) {
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book not found with id: " + id));

        bookRepository.findByIsbn(request.getIsbn())
                .ifPresent(existing -> {
                    if (!existing.getId().equals(id)) {
                        throw new DuplicateResourceException("A book with ISBN '" + request.getIsbn() + "' already exists");
                    }
                });

        validatePublishedYear(request.getPublishedYear());
        validateTotalCopies(request.getTotalCopies());

        Author author = authorRepository.findById(request.getAuthorId())
                .orElseThrow(() -> new ResourceNotFoundException("Author not found with id: " + request.getAuthorId()));

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + request.getCategoryId()));

        book.setIsbn(request.getIsbn());
        book.setTitle(request.getTitle());
        book.setPublisher(request.getPublisher());
        book.setPublishedYear(request.getPublishedYear());
        book.setTotalCopies(request.getTotalCopies());
        book.setAuthor(author);
        book.setCategory(category);

        Book updated = bookRepository.save(book);
        return mapToResponse(updated);
    }

    public void deleteBook(Long id) {
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book not found with id: " + id));
        bookRepository.delete(book);
    }

    private void validatePublishedYear(Integer year) {
        if (year != null) {
            int currentYear = java.time.Year.now().getValue();
            if (year < 1000 || year > currentYear) {
                throw new BusinessRuleException("Published year must be between 1000 and " + currentYear);
            }
        }
    }

    private void validateTotalCopies(Integer totalCopies) {
        if (totalCopies != null && totalCopies < 0) {
            throw new BusinessRuleException("Total copies cannot be negative");
        }
    }

    private BookResponse mapToResponse(Book book) {
        BookResponse response = new BookResponse();
        response.setId(book.getId());
        response.setIsbn(book.getIsbn());
        response.setTitle(book.getTitle());
        response.setPublisher(book.getPublisher());
        response.setPublishedYear(book.getPublishedYear());
        response.setTotalCopies(book.getTotalCopies());
        response.setAuthorId(book.getAuthor().getId());
        response.setAuthorName(book.getAuthor().getName());
        response.setCategoryId(book.getCategory().getId());
        response.setCategoryName(book.getCategory().getName());
        return response;
    }
}
