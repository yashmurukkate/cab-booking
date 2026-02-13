package com.cabbooking.routing.controller;

import com.cabbooking.routing.dto.RouteAssignmentResponse;
import com.cabbooking.routing.service.RoutingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/routing")
@RequiredArgsConstructor
public class RoutingController {

    private final RoutingService routingService;

    @GetMapping("/ride/{rideId}")
    public ResponseEntity<RouteAssignmentResponse> getAssignmentByRideId(@PathVariable Long rideId) {
        return ResponseEntity.ok(routingService.getAssignmentByRideId(rideId));
    }

    @GetMapping("/driver/{driverId}")
    public ResponseEntity<List<RouteAssignmentResponse>> getAssignmentsByDriverId(@PathVariable Long driverId) {
        return ResponseEntity.ok(routingService.getAssignmentsByDriverId(driverId));
    }
}
