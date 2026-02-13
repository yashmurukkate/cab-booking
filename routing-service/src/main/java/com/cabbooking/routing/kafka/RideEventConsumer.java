package com.cabbooking.routing.kafka;

import com.cabbooking.routing.dto.RideEvent;
import com.cabbooking.routing.service.RoutingService;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class RideEventConsumer {

    private static final Logger log = LoggerFactory.getLogger(RideEventConsumer.class);

    private final RoutingService routingService;

    @KafkaListener(topics = "ride-created", groupId = "routing-service-group")
    public void handleRideCreated(RideEvent event) {
        log.info("Received ride-created event for ride: {}", event.getRideId());
        routingService.assignDriver(event);
    }
}
