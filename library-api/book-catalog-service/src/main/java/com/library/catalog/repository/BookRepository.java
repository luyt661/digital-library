package com.library.catalog.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import com.library.catalog.entity.*;
import java.util.List;

public interface BookRepository extends JpaRepository<Book, Integer> {
    List<Book> findByCategory_CategoryId(Integer categoryId);
    List<Book> findByAuthor_AuthorId(Integer authorId);
    List<Book> findByStatus(Status status);
    long countByStatus(Status status);
    List<Book> findAllByBookIdIn(List<Integer> ids);
    
    long countByBookType(BookType bookType);
    java.util.Optional<Book> findByIsbn(String isbn);
    
    @org.springframework.data.jpa.repository.Query("SELECT b FROM Book b WHERE " +
        "(:search IS NULL OR LOWER(b.title) LIKE LOWER(CONCAT('%', CAST(:search AS string), '%')) " +
        "OR LOWER(b.isbn) LIKE LOWER(CONCAT('%', CAST(:search AS string), '%')) " +
        "OR LOWER(b.author.fullName) LIKE LOWER(CONCAT('%', CAST(:search AS string), '%'))) " +
        "AND (:type IS NULL OR b.bookType = :type) " +
        "AND (:categoryId IS NULL OR b.category.categoryId = :categoryId) " +
        "AND (:status IS NULL OR b.status = :status)")
    org.springframework.data.domain.Page<Book> findByFilters(
        @org.springframework.data.repository.query.Param("search") String search,
        @org.springframework.data.repository.query.Param("type") BookType type,
        @org.springframework.data.repository.query.Param("categoryId") Integer categoryId,
        @org.springframework.data.repository.query.Param("status") Status status,
        org.springframework.data.domain.Pageable pageable);
    List<Book> findTop6ByCategory_CategoryIdAndBookIdNotAndStatusOrderByCreatedAtDesc(
            Integer categoryId,
            Integer bookId,
            Status status
    );

    @org.springframework.data.jpa.repository.Query("SELECT b.bookId FROM Book b WHERE " +
        "(:keyword IS NULL OR LOWER(b.title) LIKE LOWER(CONCAT('%', CAST(:keyword AS string), '%')) " +
        "OR LOWER(b.isbn) LIKE LOWER(CONCAT('%', CAST(:keyword AS string), '%')) " +
        "OR LOWER(b.author.fullName) LIKE LOWER(CONCAT('%', CAST(:keyword AS string), '%'))) " +
        "AND (:categoryId IS NULL OR b.category.categoryId = :categoryId) " +
        "AND (:authorId IS NULL OR b.author.authorId = :authorId) " +
        "AND (:publisherId IS NULL OR b.publisher.publisherId = :publisherId)")
    java.util.List<Integer> findBookIdsByFilters(
        @org.springframework.data.repository.query.Param("keyword") String keyword,
        @org.springframework.data.repository.query.Param("categoryId") Integer categoryId,
        @org.springframework.data.repository.query.Param("authorId") Integer authorId,
        @org.springframework.data.repository.query.Param("publisherId") Integer publisherId
    );

    @org.springframework.data.jpa.repository.Query("SELECT b FROM Book b WHERE " +
        "(:keyword IS NULL OR LOWER(b.title) LIKE LOWER(CONCAT('%', CAST(:keyword AS string), '%')) " +
        "OR LOWER(b.isbn) LIKE LOWER(CONCAT('%', CAST(:keyword AS string), '%')) " +
        "OR LOWER(b.author.fullName) LIKE LOWER(CONCAT('%', CAST(:keyword AS string), '%')) " +
        "OR LOWER(b.publisher.name) LIKE LOWER(CONCAT('%', CAST(:keyword AS string), '%'))) " +
        "AND (:hasCategoryIds = false OR b.category.categoryId IN :categoryIds) " +
        "AND (:hasAuthorIds = false OR b.author.authorId IN :authorIds) " +
        "AND (:hasPublisherIds = false OR b.publisher.publisherId IN :publisherIds) " +
        "AND (:hasLanguages = false OR b.language IN :languages) " +
        "AND (:hasBookTypes = false OR b.bookType IN :bookTypes) " +
        "AND (:availability IS NULL OR " +
        "   (:availability = 'AVAILABLE' AND (SELECT COUNT(bc) FROM BookCopy bc WHERE bc.book = b AND bc.status = com.library.catalog.entity.Status.ACTIVE) > 0) OR " +
        "   (:availability = 'UNAVAILABLE' AND (SELECT COUNT(bc) FROM BookCopy bc WHERE bc.book = b AND bc.status = com.library.catalog.entity.Status.ACTIVE) = 0))"
    )
    org.springframework.data.domain.Page<Book> findEntitiesByFilters(
        @org.springframework.data.repository.query.Param("keyword") String keyword,
        @org.springframework.data.repository.query.Param("hasCategoryIds") boolean hasCategoryIds,
        @org.springframework.data.repository.query.Param("categoryIds") List<Integer> categoryIds,
        @org.springframework.data.repository.query.Param("hasAuthorIds") boolean hasAuthorIds,
        @org.springframework.data.repository.query.Param("authorIds") List<Integer> authorIds,
        @org.springframework.data.repository.query.Param("hasPublisherIds") boolean hasPublisherIds,
        @org.springframework.data.repository.query.Param("publisherIds") List<Integer> publisherIds,
        @org.springframework.data.repository.query.Param("hasLanguages") boolean hasLanguages,
        @org.springframework.data.repository.query.Param("languages") List<String> languages,
        @org.springframework.data.repository.query.Param("hasBookTypes") boolean hasBookTypes,
        @org.springframework.data.repository.query.Param("bookTypes") List<BookType> bookTypes,
        @org.springframework.data.repository.query.Param("availability") String availability,
        org.springframework.data.domain.Pageable pageable
    );


    @org.springframework.data.jpa.repository.Query("SELECT new com.library.catalog.dto.SearchBookDto(" +
        "b.bookId, b.isbn, b.title, b.description, b.publicationYear, b.language, " +
        "CAST(b.bookType AS string), b.coverImage, CAST(b.status AS string), " +
        "a.fullName, p.name, c.name, " +
        "(SELECT COUNT(bc) FROM BookCopy bc WHERE bc.book = b), " +
        "(SELECT COUNT(bc) FROM BookCopy bc WHERE bc.book = b AND bc.status = com.library.catalog.entity.Status.ACTIVE) " +
        ") " +
        "FROM Book b " +
        "LEFT JOIN b.author a " +
        "LEFT JOIN b.publisher p " +
        "LEFT JOIN b.category c " +
        "WHERE (:keyword IS NULL OR LOWER(b.title) LIKE LOWER(CONCAT('%', CAST(:keyword AS string), '%')) " +
        "OR LOWER(b.isbn) LIKE LOWER(CONCAT('%', CAST(:keyword AS string), '%')) " +
        "OR LOWER(a.fullName) LIKE LOWER(CONCAT('%', CAST(:keyword AS string), '%')) " +
        "OR LOWER(p.name) LIKE LOWER(CONCAT('%', CAST(:keyword AS string), '%'))) " +
        "AND (:hasCategoryIds = false OR c.categoryId IN :categoryIds) " +
        "AND (:hasAuthorIds = false OR a.authorId IN :authorIds) " +
        "AND (:hasPublisherIds = false OR p.publisherId IN :publisherIds) " +
        "AND (:hasLanguages = false OR b.language IN :languages) " +
        "AND (:hasBookTypes = false OR b.bookType IN :bookTypes) " +
        "AND (:availability IS NULL OR " +
        "   (:availability = 'AVAILABLE' AND (SELECT COUNT(bc) FROM BookCopy bc WHERE bc.book = b AND bc.status = com.library.catalog.entity.Status.ACTIVE) > 0) OR " +
        "   (:availability = 'UNAVAILABLE' AND (SELECT COUNT(bc) FROM BookCopy bc WHERE bc.book = b AND bc.status = com.library.catalog.entity.Status.ACTIVE) = 0))"
    )
    org.springframework.data.domain.Page<com.library.catalog.dto.SearchBookDto> searchBooks(
        @org.springframework.data.repository.query.Param("keyword") String keyword,
        @org.springframework.data.repository.query.Param("hasCategoryIds") boolean hasCategoryIds,
        @org.springframework.data.repository.query.Param("categoryIds") List<Integer> categoryIds,
        @org.springframework.data.repository.query.Param("hasAuthorIds") boolean hasAuthorIds,
        @org.springframework.data.repository.query.Param("authorIds") List<Integer> authorIds,
        @org.springframework.data.repository.query.Param("hasPublisherIds") boolean hasPublisherIds,
        @org.springframework.data.repository.query.Param("publisherIds") List<Integer> publisherIds,
        @org.springframework.data.repository.query.Param("hasLanguages") boolean hasLanguages,
        @org.springframework.data.repository.query.Param("languages") List<String> languages,
        @org.springframework.data.repository.query.Param("hasBookTypes") boolean hasBookTypes,
        @org.springframework.data.repository.query.Param("bookTypes") List<BookType> bookTypes,
        @org.springframework.data.repository.query.Param("availability") String availability,
        org.springframework.data.domain.Pageable pageable
    );
}
