package com.cabbooking.notification.kafka;

import com.cabbooking.notification.dto.BillingEvent;
import com.cabbooking.notification.dto.RideEvent;
import com.cabbooking.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EventConsumer {

    private static final Logger log = LoggerFactory.getLogger(EventConsumer.class);

    private final NotificationService notificationService;

    @KafkaListener(topics = "ride-events", groupId = "notification-service-group")
    public void handleRideEvent(RideEvent event) {
        log.info("Received ride event: type={}, rideId={}, status={}", event.getEventType(), event.getRideId(), event.getStatus());

        String message = switch (event.getEventType()) {
            case "RIDE_CREATED" -> String.format("Ride requested from %s to %s",
                    event.getPickupLocation(), event.getDropLocation());
            case "DRIVER_ASSIGNED" -> String.format("Driver assigned for ride #%d", event.getRideId());
            case "RIDE_STARTED" -> String.format("Ride #%d started. Destination: %s", event.getRideId(), event.getDropLocation());
            case "RIDE_COMPLETED" -> String.format("Ride #%d completed. Total fare: ₹%.2f", event.getRideId(), event.getFare());
            case "RIDE_CANCELLED" -> String.format("Ride #%d cancelled", event.getRideId());
            default -> String.format("Ride #%d status: %s", event.getRideId(), event.getStatus());
        };

        log.info("Creating notification for user {}: {}", event.getUserId(), message);

        try {
            notificationService.createNotification(
                    event.getUserId(),
                    event.getRideId(),
                    event.getEventType(),
                    message
            );
            log.info("Notification created successfully");
        } catch (Exception e) {
            log.error("Failed to create notification", e);
        }
    }

    @KafkaListener(topics = "billing-events", groupId = "notification-service-group")
    public void handleBillingEvent(BillingEvent event) {
        log.info("Received billing event: type={}, rideId={}", event.getEventType(), event.getRideId());

        String message = String.format("Bill generated for ride #%d. Total fare: ₹%.2f",
                event.getRideId(), event.getTotalFare());

        notificationService.createNotification(
                event.getUserId(),
                event.getRideId(),
                "BILL_GENERATED",
                message
        );
    }
}
