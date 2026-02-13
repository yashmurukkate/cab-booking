package com.cabbooking.routing.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RouteAssignmentResponse {

    private Long id;
    private Long rideId;
    private Long driverId;
    private String pickupLocation;
    private String dropLocation;
    private String status;
    private LocalDateTime assignedAt;
}
