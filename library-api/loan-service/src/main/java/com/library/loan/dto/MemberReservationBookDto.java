package com.library.loan.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MemberReservationBookDto {
    private Integer bookId;
    private String title;
    private String author;
    private String isbn;
    private String coverImage;
    private String barcode;
}
