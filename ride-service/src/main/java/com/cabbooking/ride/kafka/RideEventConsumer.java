package com.cabbooking.ride.kafka;

import com.cabbooking.ride.dto.RideEvent;
import com.cabbooking.ride.dto.BillingEvent;
import com.cabbooking.ride.entity.Ride;
import com.cabbooking.ride.entity.RideStatus;
import com.cabbooking.ride.repository.RideRepository;
import com.cabbooking.ride.service.RideService;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class RideEventConsumer {

    private static final Logger log = LoggerFactory.getLogger(RideEventConsumer.class);

    private final RideRepository rideRepository;
    private final RideService rideService;

    @KafkaListener(topics = "driver-assigned", groupId = "ride-service-group")
    public void handleDriverAssigned(RideEvent event) {
        log.info("Received driver-assigned event for ride: {}, driver: {}", event.getRideId(), event.getDriverId());

        rideRepository.findById(event.getRideId()).ifPresent(ride -> {
            ride.setDriverId(event.getDriverId());
            ride.setStatus(RideStatus.DRIVER_ASSIGNED);
            rideRepository.save(ride);
            log.info("Ride {} updated with driver {}", ride.getId(), event.getDriverId());
        });
    }

    @KafkaListener(topics = "billing-events", groupId = "ride-service-group")
    public void handleBillingEvent(BillingEvent event) {
        log.info("Received billing event: type={}, rideId={}", event.getEventType(), event.getRideId());
        
        if ("BILL_PAID".equals(event.getEventType())) {
             rideService.finalizeRide(event.getRideId());
        }
    }
}
