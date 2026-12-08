package com.example.library_management.dto.request;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class BookRequest {

    private String isbn;
    private String title;
    private String publisher;
    private Integer publishedYear;
    private Integer totalCopies;
    private Long authorId;
    private Long categoryId;
}
