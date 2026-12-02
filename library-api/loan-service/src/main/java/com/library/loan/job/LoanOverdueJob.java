package com.library.loan.job;

import com.library.loan.entity.LoanItem;
import com.library.loan.entity.Status;
import com.library.loan.repository.LoanItemRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

// Duplicate scheduler disabled in favor of LoanSchedulerService
// @Component
// @EnableScheduling
@RequiredArgsConstructor
@Slf4j
public class LoanOverdueJob {

    private final LoanItemRepository loanItemRepository;

    @Scheduled(cron = "0 0 * * * *") // Runs at top of every hour
    @Transactional
    public void markOverdueLoans() {
        log.info("Running LoanOverdueJob to check for overdue items...");
        List<LoanItem> overdueItems = loanItemRepository.findByDueAtBeforeAndStatus(LocalDateTime.now(), Status.ON_LOAN);
        
        for (LoanItem item : overdueItems) {
            item.setStatus(Status.OVERDUE);
            loanItemRepository.save(item);
            
            // TODO: Publish Event cho fine-service (e.g. using Kafka or RabbitMQ)
            log.info("Marked LoanItem {} as OVERDUE", item.getLoanItemId());
        }
    }
}
