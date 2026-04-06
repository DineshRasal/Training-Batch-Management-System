package com.training.service;

import com.training.entity.Batch;
import com.training.entity.Notification;
import com.training.repository.BatchRepository;
import com.training.repository.NotificationRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final BatchRepository batchRepository;

    public NotificationService(NotificationRepository notificationRepository, BatchRepository batchRepository) {
        this.notificationRepository = notificationRepository;
        this.batchRepository = batchRepository;
    }

    public Notification sendNotification(Long batchId, String message) {
        Batch batch = batchRepository.findById(batchId).orElseThrow();
        Notification notification = new Notification();
        notification.setBatch(batch);
        notification.setMessage(message);
        notification.setSentDate(LocalDate.now());
        sendWhatsAppMessage(message);
        return notificationRepository.save(notification);
    }

    public List<Notification> getByBatch(Long batchId) {
        return notificationRepository.findByBatchId(batchId);
    }

    private void sendWhatsAppMessage(String message) {
        // TODO: Integrate Twilio or Meta WhatsApp Cloud API
        System.out.println("WhatsApp notification: " + message);
    }
}
