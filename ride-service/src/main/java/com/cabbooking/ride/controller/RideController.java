package com.cabbooking.ride.controller;

import com.cabbooking.ride.dto.RideRequest;
import com.cabbooking.ride.dto.RideResponse;
import com.cabbooking.ride.service.RideService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rides")
@RequiredArgsConstructor
public class RideController {

    private static final Logger log = LoggerFactory.getLogger(RideController.class);

    private final RideService rideService;
    
    @jakarta.annotation.PostConstruct
    public void init() {
        log.info("RideController BEAN CREATED!");
    }
    
    @GetMapping("/test")
    public String test() {
        return "OK";
    }

    @PostMapping
    public ResponseEntity<RideResponse> createRide(@Valid @RequestBody RideRequest request) {
        log.info("Create ride request from user: {}", request.getUserId());
        RideResponse response = rideService.createRide(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }



    @PutMapping("/{id}/start-with-otp")
    public ResponseEntity<RideResponse> startRideWithOtp(@PathVariable Long id, @RequestParam String otp) {
        return ResponseEntity.ok(rideService.startRideWithOtp(id, otp));
    }

    @PutMapping("/{id}/complete")
    public ResponseEntity<RideResponse> completeRide(@PathVariable Long id) {
        log.info("CONTROLLER: Received complete request for ride {}", id);
        try {
            return ResponseEntity.ok(rideService.completeRide(id));
        } catch (Throwable e) {
            log.error("CONTROLLER: Error completing ride {}", id, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PutMapping("/{id}/payment-confirmed")
    public ResponseEntity<Void> confirmPayment(@PathVariable Long id) {
        rideService.finalizeRide(id);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<RideResponse> cancelRide(@PathVariable Long id) {
        return ResponseEntity.ok(rideService.cancelRide(id));
    }

    @GetMapping("/{id}")
    public ResponseEntity<RideResponse> getRideById(@PathVariable Long id) {
        return ResponseEntity.ok(rideService.getRideById(id));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<RideResponse>> getRidesByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(rideService.getRidesByUserId(userId));
    }

    @GetMapping("/driver/{driverId}")
    public ResponseEntity<List<RideResponse>> getRidesByDriverId(@PathVariable Long driverId) {
        return ResponseEntity.ok(rideService.getRidesByDriverId(driverId));
    }

    @GetMapping
    public ResponseEntity<List<RideResponse>> getAllRides() {
        return ResponseEntity.ok(rideService.getAllRides());
    }
}
