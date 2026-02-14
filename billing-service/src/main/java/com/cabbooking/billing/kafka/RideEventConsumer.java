package com.cabbooking.billing.kafka;

import com.cabbooking.billing.dto.RideEvent;
import com.cabbooking.billing.service.BillingService;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class RideEventConsumer {

    private static final Logger log = LoggerFactory.getLogger(RideEventConsumer.class);

    private final BillingService billingService;

    // @KafkaListener(topics = "ride-completed", groupId = "billing-service-group")
    public void handleRideCompleted(RideEvent event) {
        log.info("Received ride-completed event for ride: {}", event.getRideId());
        billingService.calculateAndSaveBill(event);
    }
}
