package com.library.member.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class WishlistStatusResponse {
    private Integer bookId;
    private boolean wishlisted;
}
