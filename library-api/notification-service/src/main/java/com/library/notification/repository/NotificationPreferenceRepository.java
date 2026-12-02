package com.library.notification.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import com.library.notification.entity.*;

public interface NotificationPreferenceRepository extends JpaRepository<NotificationPreference, Integer> {}
