package com.learnhub.notificationservice.service;

import com.learnhub.notificationservice.entity.Notification;
import com.learnhub.notificationservice.repository.NotificationRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository repository;

    public NotificationServiceImpl(NotificationRepository repository) {
        this.repository = repository;
    }

    @Override
    public Notification createNotification(Notification notification) {
        return repository.save(notification);
    }

    @Override
    public List<Notification> getAllNotifications() {
        return repository.findAll();
    }

    @Override
    public List<Notification> getNotificationsByUser(String userId) {
        return repository.findByUserId(userId);
    }

    @Override
    public Notification markAsRead(Long id) {
        Notification notification = repository.findById(id).orElseThrow();
        notification.setIsRead(true);
        return repository.save(notification);
    }

    @Override
    public void deleteNotification(Long id) {
        repository.deleteById(id);
    }
}
