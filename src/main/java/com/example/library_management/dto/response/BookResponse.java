package com.example.library_management.dto.response;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class BookResponse {

    private Long id;
    private String isbn;
    private String title;
    private String publisher;
    private Integer publishedYear;
    private Integer totalCopies;
    private Long authorId;
    private String authorName;
    private Long categoryId;
    private String categoryName;
}
