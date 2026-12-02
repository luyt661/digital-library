package com.library.loan.dto.stats;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
@Data @NoArgsConstructor @AllArgsConstructor
public class NearDueDto {
    private String memberName;
    private String bookTitle;
    private LocalDateTime dueAt;
    private Long overdueDays;
}
