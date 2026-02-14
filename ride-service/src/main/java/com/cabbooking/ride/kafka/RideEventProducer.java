package com.cabbooking.ride.kafka;

import com.cabbooking.ride.dto.RideEvent;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

@Service
public class RideEventProducer {

    private static final Logger log = LoggerFactory.getLogger(RideEventProducer.class);

    @org.springframework.beans.factory.annotation.Autowired(required = false)
    private KafkaTemplate<String, RideEvent> kafkaTemplate;

    public void publishRideCreated(RideEvent event) {
        if (kafkaTemplate == null) {
            log.warn("Kafka is disabled. Skipping event publication: {}", event.getRideId());
            return;
        }
        log.info("Publishing ride-created event for ride: {}", event.getRideId());
        kafkaTemplate.send("ride-created", String.valueOf(event.getRideId()), event);
        kafkaTemplate.send("ride-events", String.valueOf(event.getRideId()), event);
    }

    public void publishRideCompleted(RideEvent event) {
        if (kafkaTemplate == null) {
            log.warn("Kafka is disabled. Skipping event publication: {}", event.getRideId());
            return;
        }
        log.info("Publishing ride-completed event for ride: {}", event.getRideId());
        kafkaTemplate.send("ride-completed", String.valueOf(event.getRideId()), event);
        kafkaTemplate.send("ride-events", String.valueOf(event.getRideId()), event);
    }

    public void publishRideEvent(String topic, RideEvent event) {
        if (kafkaTemplate == null) {
            log.warn("Kafka is disabled. Skipping event publication: {}", event.getRideId());
            return;
        }
        log.info("Publishing event to topic {} for ride: {}", topic, event.getRideId());
        kafkaTemplate.send(topic, String.valueOf(event.getRideId()), event);
    }
}
