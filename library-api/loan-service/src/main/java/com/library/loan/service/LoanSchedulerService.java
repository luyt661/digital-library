package com.library.loan.service;

import com.library.loan.client.FineClient;
import com.library.loan.client.NotificationClient;
import com.library.loan.entity.LoanItem;
import com.library.loan.entity.Status;
import com.library.loan.repository.LoanItemRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class LoanSchedulerService {

    private final LoanItemRepository loanItemRepository;
    private final FineClient fineClient;
    private final NotificationClient notificationClient;

    /**
     * Runs every day at 8:00 AM to check for overdue loans.
     * (For testing, you can change to: @Scheduled(cron = "0 * * * * ?"))
     */
    @Scheduled(cron = "0 0 8 * * ?")
    @Transactional
    public void checkOverdueLoans() {
        log.info("Starting daily overdue loans check...");
        
        LocalDate today = LocalDate.now();
        List<LoanItem> overdueItems = loanItemRepository.findByDueAtBeforeAndStatus(LocalDateTime.now(), Status.ON_LOAN);
        
        log.info("Found {} on-loan items that are now overdue.", overdueItems.size());
        
        for (LoanItem item : overdueItems) {
            item.setStatus(Status.OVERDUE);
            loanItemRepository.save(item);
            
            long daysOverdue = ChronoUnit.DAYS.between(item.getDueAt().toLocalDate(), today);
            
            // Generate Fine
            fineClient.createFine(FineClient.CreateFineRequest.builder()
                    .memberId(item.getLoan().getMemberId())
                    .loanItemId(item.getLoanItemId())
                    .overdueDays((int) daysOverdue)
                    .build());
                    
            // Send Notification
            String deduplicationKey = "OVERDUE_" + item.getLoanItemId() + "_" + today.toString();
            notificationClient.createNotification(NotificationClient.CreateNotificationRequest.builder()
                    .memberId(item.getLoan().getMemberId())
                    .type("OVERDUE")
                    .message("Your loan item (Book ID: " + item.getBookId() + ") is overdue by " + daysOverdue + " days. Please return it and pay the fine.")
                    .deduplicationKey(deduplicationKey)
                    .build());
        }
        
        // Also check already overdue loans to increase fine and send daily reminder
        List<LoanItem> alreadyOverdueItems = loanItemRepository.findByStatus(Status.OVERDUE);
        log.info("Found {} already overdue loan items for daily reminders.", alreadyOverdueItems.size());
        
        for (LoanItem item : alreadyOverdueItems) {
            if (item.getDueAt() == null) continue;
            long daysOverdue = ChronoUnit.DAYS.between(item.getDueAt().toLocalDate(), today);
            if (daysOverdue <= 0) continue;

            // Re-generate/Update fine
            fineClient.createFine(FineClient.CreateFineRequest.builder()
                    .memberId(item.getLoan().getMemberId())
                    .loanItemId(item.getLoanItemId())
                    .overdueDays((int) daysOverdue)
                    .build());
                    
            // Send Notification
            String deduplicationKey = "OVERDUE_" + item.getLoanItemId() + "_" + today.toString();
            notificationClient.createNotification(NotificationClient.CreateNotificationRequest.builder()
                    .memberId(item.getLoan().getMemberId())
                    .type("OVERDUE")
                    .message("Daily Reminder: Your loan item (Book ID: " + item.getBookId() + ") is overdue by " + daysOverdue + " days. Please return it and pay the fine.")
                    .deduplicationKey(deduplicationKey)
                    .build());
        }
        
        log.info("Completed daily overdue loans check.");
    }
}
