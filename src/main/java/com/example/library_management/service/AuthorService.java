package com.example.library_management.service;

import com.example.library_management.dto.request.AuthorRequest;
import com.example.library_management.dto.response.AuthorResponse;
import com.example.library_management.entity.Author;
import com.example.library_management.exception.BusinessRuleException;
import com.example.library_management.exception.DuplicateResourceException;
import com.example.library_management.exception.ResourceNotFoundException;
import com.example.library_management.repository.AuthorRepository;
import com.example.library_management.repository.BookRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AuthorService {

    private final AuthorRepository authorRepository;
    private final BookRepository bookRepository;

    public List<AuthorResponse> getAllAuthors() {
        return authorRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public AuthorResponse getAuthorById(Long id) {
        Author author = authorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Author not found with id: " + id));
        return mapToResponse(author);
    }

    public AuthorResponse createAuthor(AuthorRequest request) {
        if (request.getEmail() != null && !request.getEmail().isBlank()) {
            if (authorRepository.existsByEmail(request.getEmail())) {
                throw new DuplicateResourceException("An author with this email already exists");
            }
        }

        Author author = new Author();
        author.setName(request.getName());
        author.setEmail(request.getEmail());
        author.setBiography(request.getBiography());

        Author saved = authorRepository.save(author);
        return mapToResponse(saved);
    }

    public AuthorResponse updateAuthor(Long id, AuthorRequest request) {
        Author author = authorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Author not found with id: " + id));

        if (request.getEmail() != null && !request.getEmail().isBlank()) {
            authorRepository.findByEmail(request.getEmail())
                    .ifPresent(existing -> {
                        if (!existing.getId().equals(id)) {
                            throw new DuplicateResourceException("An author with this email already exists");
                        }
                    });
        }

        author.setName(request.getName());
        author.setEmail(request.getEmail());
        author.setBiography(request.getBiography());

        Author updated = authorRepository.save(author);
        return mapToResponse(updated);
    }

    public void deleteAuthor(Long id) {
        Author author = authorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Author not found with id: " + id));

        if (bookRepository.existsByAuthorId(id)) {
            throw new BusinessRuleException("Cannot delete author because they have associated books");
        }

        authorRepository.delete(author);
    }

    private AuthorResponse mapToResponse(Author author) {
        AuthorResponse response = new AuthorResponse();
        response.setId(author.getId());
        response.setName(author.getName());
        response.setEmail(author.getEmail());
        response.setBiography(author.getBiography());
        return response;
    }
}
