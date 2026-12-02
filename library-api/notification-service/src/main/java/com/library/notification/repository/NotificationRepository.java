package com.library.notification.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import com.library.notification.entity.*;

public interface NotificationRepository extends JpaRepository<Notification, Integer> {
    java.util.Optional<Notification> findByDeduplicationKey(String key);
    java.util.List<Notification> findByMemberId(Integer memberId);
    java.util.List<Notification> findByMemberIdAndStatus(Integer memberId, com.library.notification.entity.Status status);
}
