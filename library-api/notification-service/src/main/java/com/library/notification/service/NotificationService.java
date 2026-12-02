package com.library.notification.service;

import com.library.notification.dto.CreateNotificationRequest;
import com.library.notification.dto.NotificationDto;
import com.library.notification.entity.Notification;
import com.library.notification.entity.NotificationPreference;
import com.library.notification.entity.Status;
import com.library.notification.mapper.NotificationMapper;
import com.library.notification.repository.NotificationPreferenceRepository;
import com.library.notification.repository.NotificationRepository;
import com.library.notification.sender.NotificationSender;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {
    private final NotificationRepository notificationRepository;
    private final NotificationPreferenceRepository preferenceRepository;
    private final NotificationMapper mapper;
    private final List<NotificationSender> senders;

    @Transactional
    public NotificationDto createNotification(CreateNotificationRequest request) {
        Optional<Notification> existing = notificationRepository.findByDeduplicationKey(request.getDeduplicationKey());
        if (existing.isPresent()) {
            log.info("Notification with key {} already exists. Skipping creation.", request.getDeduplicationKey());
            return mapper.toDto(existing.get());
        }

        Notification notification = Notification.builder()
                .memberId(request.getMemberId())
                .type(request.getType())
                .message(request.getMessage())
                .status(Status.UNREAD)
                .deduplicationKey(request.getDeduplicationKey())
                .build();

        NotificationPreference pref = preferenceRepository.findById(request.getMemberId()).orElse(new NotificationPreference(request.getMemberId(), true, true, null));
        
        try {
            // Save to DB initially to avoid constraint violations later
            notification = notificationRepository.saveAndFlush(notification);
            
            // Dispatch to all senders (InAppSender will just update the DB, which is fine)
            for (NotificationSender sender : senders) {
                // Future expansion: skip EmailSender if pref.getEmailEnabled() == false
                sender.send(notification);
            }
            
            return mapper.toDto(notification);
            
        } catch (DataIntegrityViolationException e) {
            log.info("Constraint violation: Notification with key {} was created by another thread.", request.getDeduplicationKey());
            return mapper.toDto(notificationRepository.findByDeduplicationKey(request.getDeduplicationKey()).orElseThrow());
        }
    }

    public List<NotificationDto> getNotifications(Integer memberId, Status status) {
        List<Notification> list = (status == null) ?
                notificationRepository.findByMemberId(memberId) :
                notificationRepository.findByMemberIdAndStatus(memberId, status);
        return list.stream().map(mapper::toDto).collect(Collectors.toList());
    }

    @Transactional
    public NotificationDto markAsRead(Integer id) {
        Notification notification = notificationRepository.findById(id).orElseThrow(() -> new RuntimeException("Not found"));
        notification.setStatus(Status.READ);
        notification.setReadAt(LocalDateTime.now());
        return mapper.toDto(notificationRepository.save(notification));
    }
}
