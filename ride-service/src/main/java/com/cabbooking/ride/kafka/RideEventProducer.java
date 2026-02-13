package com.cabbooking.ride.kafka;

import com.cabbooking.ride.dto.RideEvent;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class RideEventProducer {

    private static final Logger log = LoggerFactory.getLogger(RideEventProducer.class);

    private final KafkaTemplate<String, RideEvent> kafkaTemplate;

    public void publishRideCreated(RideEvent event) {
        log.info("Publishing ride-created event for ride: {}", event.getRideId());
        kafkaTemplate.send("ride-created", String.valueOf(event.getRideId()), event);
        kafkaTemplate.send("ride-events", String.valueOf(event.getRideId()), event);
    }

    public void publishRideCompleted(RideEvent event) {
        log.info("Publishing ride-completed event for ride: {}", event.getRideId());
        kafkaTemplate.send("ride-completed", String.valueOf(event.getRideId()), event);
        kafkaTemplate.send("ride-events", String.valueOf(event.getRideId()), event);
    }

    public void publishRideEvent(String topic, RideEvent event) {
        log.info("Publishing event to topic {} for ride: {}", topic, event.getRideId());
        kafkaTemplate.send(topic, String.valueOf(event.getRideId()), event);
    }
}
