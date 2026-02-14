package com.cabbooking.ride.service;

import com.cabbooking.ride.dto.RideEvent;
import com.cabbooking.ride.dto.RideRequest;
import com.cabbooking.ride.dto.RideResponse;
import com.cabbooking.ride.entity.Ride;
import com.cabbooking.ride.entity.RideStatus;
import com.cabbooking.ride.exception.InvalidRideStateException;
import com.cabbooking.ride.exception.ResourceNotFoundException;
import com.cabbooking.ride.kafka.RideEventProducer;
import com.cabbooking.ride.repository.RideRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RideService {

    private static final Logger log = LoggerFactory.getLogger(RideService.class);

    @jakarta.annotation.PostConstruct
    public void init() {
        log.info("RideService BEAN CREATED!");
    }

    private final RideRepository rideRepository;
    private final RideEventProducer rideEventProducer;
    private final RestTemplate restTemplate;

    private static final double BASE_FARE = 50.0;
    private static final double PER_KM_RATE = 12.0;
    private static final double BOOKING_FEE = 15.0;

    public RideResponse createRide(RideRequest request) {
        log.info("Creating ride for user: {}", request.getUserId());

        // 1. Validate One Ride Policy
        if (rideRepository.existsByUserIdAndStatusIn(request.getUserId(), 
                java.util.List.of(RideStatus.REQUESTED, RideStatus.DRIVER_ASSIGNED, RideStatus.IN_PROGRESS, RideStatus.PAYMENT_PENDING))) {
            throw new InvalidRideStateException("You already have an active ride. Please complete or cancel it before booking a new one.");
        }

        // 2. Calculate fare
        double fare = BASE_FARE + (request.getDistance() * PER_KM_RATE) + BOOKING_FEE;
        fare = Math.round(fare * 100.0) / 100.0;

        // 3. Generate 4-digit OTP
        String otp = String.format("%04d", new Random().nextInt(10000));

        // 4. Create ride
        Ride ride = Ride.builder()
                .userId(request.getUserId())
                .pickupLocation(request.getPickupLocation())
                .dropLocation(request.getDropLocation())
                .distance(request.getDistance())
                .fare(fare)
                .otp(otp)
                .status(RideStatus.REQUESTED)
                .build();

        ride = rideRepository.save(ride);
        log.info("Ride created with id: {} and OTP: {}", ride.getId(), otp);

        // 5. Auto-assign an available driver
        try {
            assignDriver(ride);
        } catch (Exception e) {
            log.warn("Failed to auto-assign driver: {}", e.getMessage());
        }

        // 6. Publish event (best-effort)
        try {
            RideEvent event = buildRideEvent(ride, "RIDE_CREATED");
            rideEventProducer.publishRideCreated(event);
        } catch (Exception e) {
            log.warn("Kafka publish failed: {}", e.getMessage());
        }

        return mapToResponse(ride);
    }

    private void assignDriver(Ride ride) {
        log.info("Auto-assigning driver for ride: {}", ride.getId());
        ResponseEntity<List<Map<String, Object>>> response = restTemplate.exchange(
                "http://driver-service/api/drivers/available",
                HttpMethod.GET, null,
                new ParameterizedTypeReference<List<Map<String, Object>>>() {}
        );

        List<Map<String, Object>> drivers = response.getBody();
        if (drivers == null || drivers.isEmpty()) {
            log.info("No available drivers for ride: {}", ride.getId());
            return;
        }

        Map<String, Object> selected = drivers.get(0);
        Long driverId = ((Number) selected.get("id")).longValue();
        log.info("Assigning driver {} to ride {}", driverId, ride.getId());

        ride.setDriverId(driverId);
        ride.setStatus(RideStatus.DRIVER_ASSIGNED);
        rideRepository.save(ride);

        try {
            restTemplate.put("http://driver-service/api/drivers/{id}/status?status=ON_RIDE", null, driverId);
        } catch (Exception e) {
            log.warn("Failed to update driver status: {}", e.getMessage());
        }
        
        sendNotification(ride.getUserId(), ride.getId(), "DRIVER_ASSIGNED", "Driver " + selected.get("name") + " has been assigned to your ride.");
    }

    public RideResponse startRideWithOtp(Long rideId, String otp) {
        Ride ride = findRideById(rideId);

        if (ride.getStatus() != RideStatus.DRIVER_ASSIGNED) {
            throw new InvalidRideStateException("Ride must have a driver assigned before starting");
        }

        if (ride.getOtp() == null || !ride.getOtp().equals(otp)) {
            throw new InvalidRideStateException("Invalid OTP. Please ask the customer for the correct code.");
        }

        ride.setStatus(RideStatus.IN_PROGRESS);
        ride.setStartTime(LocalDateTime.now());
        ride = rideRepository.save(ride);
        log.info("Ride {} started with OTP verification", rideId);
        
        sendNotification(ride.getUserId(), rideId, "RIDE_STARTED", "Your ride has started. Enjoy your journey!");

        return mapToResponse(ride);
    }



    public RideResponse completeRide(Long rideId) {
        log.info("Request to complete ride: {}", rideId);
        try {
            Ride ride = findRideById(rideId);

            if (ride.getStatus() != RideStatus.IN_PROGRESS && ride.getStatus() != RideStatus.DRIVER_ASSIGNED) {
                if (ride.getStatus() == RideStatus.PAYMENT_PENDING || ride.getStatus() == RideStatus.COMPLETED) {
                    return mapToResponse(ride);
                }
                throw new InvalidRideStateException("Ride must be in progress to complete");
            }

            // 1. Update State (Critical)
            ride.setStatus(RideStatus.PAYMENT_PENDING);
            ride.setEndTime(LocalDateTime.now());
            if (ride.getStartTime() == null) ride.setStartTime(ride.getCreatedAt());
            ride = rideRepository.save(ride);
            log.info("Ride {} state updated to PAYMENT_PENDING", rideId);

            // 2. Free Driver (Non-Critical)
            if (ride.getDriverId() != null) {
                try {
                    restTemplate.put("http://driver-service/api/drivers/{id}/status?status=ACTIVE", null, ride.getDriverId());
                    restTemplate.put("http://driver-service/api/drivers/{id}/toggle-availability", null, ride.getDriverId());
                } catch (Exception e) {
                    log.warn("Failed to free driver (non-fatal): {}", e.getMessage());
                }
            }

            // 3. Notify Billing & Events (Non-Critical)
            try {
                RideEvent event = buildRideEvent(ride, "RIDE_COMPLETED");
                
                // Kafka (Best Effort)
                try {
                    if (rideEventProducer != null) {
                         rideEventProducer.publishRideCompleted(event);
                    }
                } catch (Exception e) {
                    log.warn("Kafka publish failed: {}", e.getMessage());
                }
                
                // REST Fallback (Best Effort)
                try {
                    restTemplate.postForEntity("http://billing-service/api/billing/create", event, Void.class);
                    log.info("Billing Service notified via REST");
                } catch (Exception ex) {
                    log.warn("Billing Service REST call failed: {}", ex.getMessage());
                }

            } catch (Exception e) {
                log.warn("Event processing failed: {}", e.getMessage());
            }
            
            return mapToResponse(ride);
        } catch (Exception e) {
             log.error("Error completing ride " + rideId, e);
             throw new RuntimeException("Failed to complete ride: " + e.getMessage());
        }
    }

    public void finalizeRide(Long rideId) {
        Ride ride = findRideById(rideId);
        if (ride.getStatus() == RideStatus.PAYMENT_PENDING) {
            ride.setStatus(RideStatus.COMPLETED);
            rideRepository.save(ride);
            ride.setStatus(RideStatus.COMPLETED);
            rideRepository.save(ride);
            log.info("Ride {} payment confirmed, marked as COMPLETED", rideId);
            sendNotification(ride.getUserId(), rideId, "RIDE_COMPLETED", "Payment received. Ride completed. Thank you!");
        }
    }

    public RideResponse cancelRide(Long rideId) {
        Ride ride = findRideById(rideId);

        if (ride.getStatus() == RideStatus.COMPLETED) {
            throw new InvalidRideStateException("Cannot cancel a completed ride");
        }

        if (ride.getDriverId() != null) {
            try {
                restTemplate.put("http://driver-service/api/drivers/{id}/status?status=ACTIVE", null, ride.getDriverId());
                restTemplate.put("http://driver-service/api/drivers/{id}/toggle-availability", null, ride.getDriverId());
            } catch (Exception e) {
                log.warn("Failed to free driver: {}", e.getMessage());
            }
        }

        ride.setStatus(RideStatus.CANCELLED);
        ride = rideRepository.save(ride);
        log.info("Ride {} cancelled", rideId);

        try {
            RideEvent event = buildRideEvent(ride, "RIDE_CANCELLED");
            rideEventProducer.publishRideEvent("ride-events", event);
        } catch (Exception e) {
            log.warn("Kafka publish failed: {}", e.getMessage());
        }

        return mapToResponse(ride);
    }

    public RideResponse getRideById(Long rideId) {
        return mapToResponse(findRideById(rideId));
    }

    public List<RideResponse> getRidesByUserId(Long userId) {
        return rideRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::mapToResponse).collect(Collectors.toList());
    }

    public List<RideResponse> getRidesByDriverId(Long driverId) {
        return rideRepository.findByDriverId(driverId).stream()
                .map(this::mapToResponse).collect(Collectors.toList());
    }

    public List<RideResponse> getAllRides() {
        return rideRepository.findAll().stream()
                .map(this::mapToResponse).collect(Collectors.toList());
    }

    private Ride findRideById(Long rideId) {
        return rideRepository.findById(rideId)
                .orElseThrow(() -> new ResourceNotFoundException("Ride not found with id: " + rideId));
    }

    private Map<String, Object> getDriverDetails(Long driverId) {
        if (driverId == null) return null;
        try {
            ResponseEntity<Map<String, Object>> res = restTemplate.exchange(
                    "http://driver-service/api/drivers/{id}",
                    HttpMethod.GET, null,
                    new ParameterizedTypeReference<Map<String, Object>>() {}, driverId
            );
            return res.getBody();
        } catch (Exception e) {
            return null;
        }
    }

    private RideEvent buildRideEvent(Ride ride, String eventType) {
        return RideEvent.builder()
                .rideId(ride.getId()).userId(ride.getUserId()).driverId(ride.getDriverId())
                .pickupLocation(ride.getPickupLocation()).dropLocation(ride.getDropLocation())
                .status(ride.getStatus().name()).distance(ride.getDistance()).fare(ride.getFare())
                .eventType(eventType).timestamp(LocalDateTime.now()).build();
    }
    
    private void sendNotification(Long userId, Long rideId, String type, String message) {
        try {
            Map<String, Object> req = new HashMap<>();
            req.put("userId", userId);
            req.put("rideId", rideId);
            req.put("type", type);
            req.put("message", message);
            restTemplate.postForLocation("http://notification-service/api/notifications/send", req);
        } catch (Exception e) {
            log.warn("Failed to send notification: {}", e.getMessage());
        }
    }

    private RideResponse mapToResponse(Ride ride) {
        Map<String, Object> driverDetails = getDriverDetails(ride.getDriverId());
        return RideResponse.builder()
                .id(ride.getId()).userId(ride.getUserId()).driverId(ride.getDriverId())
                .pickupLocation(ride.getPickupLocation()).dropLocation(ride.getDropLocation())
                .status(ride.getStatus().name()).distance(ride.getDistance()).fare(ride.getFare())
                .otp(ride.getOtp())
                .driverName(driverDetails != null ? (String) driverDetails.get("name") : null)
                .driverPhone(driverDetails != null ? (String) driverDetails.get("phone") : null)
                .vehicleNumber(driverDetails != null ? (String) driverDetails.get("vehicleNumber") : null)
                .startTime(ride.getStartTime()).endTime(ride.getEndTime()).createdAt(ride.getCreatedAt())
                .build();
    }
}
