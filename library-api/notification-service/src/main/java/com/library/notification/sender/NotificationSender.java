package com.library.notification.sender;
import com.library.notification.entity.Notification;

public interface NotificationSender {
    void send(Notification notification);
}
