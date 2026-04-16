package com.esprit.microservice.eventservice;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class RegistrationService {

    private final RegistrationRepository registrationRepository;
    private final EventRepository eventRepository;
    private final NotificationClient notificationClient;

    public RegistrationService(
            RegistrationRepository registrationRepository,
            EventRepository eventRepository,
            NotificationClient notificationClient
    ) {
        this.registrationRepository = registrationRepository;
        this.eventRepository = eventRepository;
        this.notificationClient = notificationClient;
    }

    public Registration register(Long eventId, String studentId) {
        if (eventId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "eventId is required");
        }

        final String normalizedStudentId = studentId == null ? "" : studentId.trim();
        if (normalizedStudentId.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "studentId is required");
        }

        final Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found with id: " + eventId));

        if (registrationRepository.existsByEventIdAndStudentId(eventId, normalizedStudentId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Student is already registered for this event");
        }

        final Registration registration = new Registration();
        registration.setEventId(eventId);
        registration.setStudentId(normalizedStudentId);
        registration.setEventName(event.getName());
        registration.setEventDate(event.getDateDebut());
        registration.setEventLieu(event.getLieu());

        final Registration savedRegistration = registrationRepository.save(registration);

        final NotificationRequest request = new NotificationRequest(
                normalizedStudentId,
                "Event Registration Confirmed",
                "You are registered for '" + event.getName() + "'.",
                "EVENT_REGISTRATION"
        );
        sendNotificationSafely(request);

        return savedRegistration;
    }

    public List<Registration> getStudentRegistrations(String studentId) {
        final String normalizedStudentId = studentId == null ? "" : studentId.trim();
        if (normalizedStudentId.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "studentId is required");
        }

        return registrationRepository.findByStudentIdOrderByRegisteredAtDesc(normalizedStudentId);
    }

    public void cancelRegistration(Long registrationId) {
        final Registration registration = registrationRepository.findById(registrationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Registration not found with id: " + registrationId));

        registrationRepository.deleteById(registrationId);

        final NotificationRequest request = new NotificationRequest(
                registration.getStudentId(),
                "Event Registration Cancelled",
                "Your registration for '" + registration.getEventName() + "' has been cancelled.",
                "EVENT_CANCELLATION"
        );
        sendNotificationSafely(request);
    }

    private void sendNotificationSafely(NotificationRequest request) {
        try {
            notificationClient.sendNotification(request);
        } catch (Exception exception) {
            System.err.println("Failed to send event notification: " + exception.getMessage());
        }
    }
}
