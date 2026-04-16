package com.learnhub.notificationservice.service;

import com.learnhub.notificationservice.entity.Notification;
import java.util.List;

public interface NotificationService {

    Notification createNotification(Notification notification);

    List<Notification> getAllNotifications();

    List<Notification> getNotificationsByUser(String userId);

    Notification markAsRead(Long id);

    void deleteNotification(Long id);

}
