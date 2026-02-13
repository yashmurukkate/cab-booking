package com.cabbooking.routing.service;

import com.cabbooking.routing.dto.DriverInfo;
import com.cabbooking.routing.dto.RideEvent;
import com.cabbooking.routing.dto.RouteAssignmentResponse;
import com.cabbooking.routing.entity.RouteAssignment;
import com.cabbooking.routing.repository.RouteAssignmentRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RoutingService {

    private static final Logger log = LoggerFactory.getLogger(RoutingService.class);

    private final RouteAssignmentRepository repository;
    private final RestTemplate restTemplate;
    private final KafkaTemplate<String, RideEvent> kafkaTemplate;

    @Value("${driver-service.url}")
    private String driverServiceUrl;

    public void assignDriver(RideEvent rideEvent) {
        log.info("Assigning driver for ride: {}", rideEvent.getRideId());

        try {
            // Get available drivers from Driver Service
            ResponseEntity<List<DriverInfo>> response = restTemplate.exchange(
                    driverServiceUrl + "/api/drivers/available",
                    HttpMethod.GET,
                    null,
                    new ParameterizedTypeReference<List<DriverInfo>>() {}
            );

            List<DriverInfo> availableDrivers = response.getBody();

            if (availableDrivers == null || availableDrivers.isEmpty()) {
                log.warn("No available drivers for ride: {}", rideEvent.getRideId());
                return;
            }

            // Simple assignment: pick the first available driver
            DriverInfo selectedDriver = availableDrivers.get(0);
            log.info("Selected driver: {} for ride: {}", selectedDriver.getId(), rideEvent.getRideId());

            // Mark driver as on-ride
            restTemplate.put(
                    driverServiceUrl + "/api/drivers/" + selectedDriver.getId() + "/status?status=ON_RIDE",
                    null
            );

            // Save route assignment
            RouteAssignment assignment = RouteAssignment.builder()
                    .rideId(rideEvent.getRideId())
                    .driverId(selectedDriver.getId())
                    .pickupLocation(rideEvent.getPickupLocation())
                    .dropLocation(rideEvent.getDropLocation())
                    .status("ASSIGNED")
                    .build();

            repository.save(assignment);

            // Publish driver-assigned event
            RideEvent assignedEvent = RideEvent.builder()
                    .rideId(rideEvent.getRideId())
                    .userId(rideEvent.getUserId())
                    .driverId(selectedDriver.getId())
                    .pickupLocation(rideEvent.getPickupLocation())
                    .dropLocation(rideEvent.getDropLocation())
                    .distance(rideEvent.getDistance())
                    .status("DRIVER_ASSIGNED")
                    .eventType("DRIVER_ASSIGNED")
                    .timestamp(LocalDateTime.now())
                    .build();

            kafkaTemplate.send("driver-assigned", String.valueOf(rideEvent.getRideId()), assignedEvent);
            log.info("Driver {} assigned to ride {}", selectedDriver.getId(), rideEvent.getRideId());

        } catch (Exception e) {
            log.error("Error assigning driver for ride {}: {}", rideEvent.getRideId(), e.getMessage());
        }
    }

    public RouteAssignmentResponse getAssignmentByRideId(Long rideId) {
        RouteAssignment assignment = repository.findByRideId(rideId)
                .orElseThrow(() -> new RuntimeException("Assignment not found for ride: " + rideId));

        return mapToResponse(assignment);
    }

    public List<RouteAssignmentResponse> getAssignmentsByDriverId(Long driverId) {
        return repository.findByDriverId(driverId).stream()
                .map(this::mapToResponse)
                .toList();
    }

    private RouteAssignmentResponse mapToResponse(RouteAssignment a) {
        return RouteAssignmentResponse.builder()
                .id(a.getId())
                .rideId(a.getRideId())
                .driverId(a.getDriverId())
                .pickupLocation(a.getPickupLocation())
                .dropLocation(a.getDropLocation())
                .status(a.getStatus())
                .assignedAt(a.getAssignedAt())
                .build();
    }
}
