package com.cabbooking.ride.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RideResponse {

    private Long id;
    private Long userId;
    private Long driverId;
    private String pickupLocation;
    private String dropLocation;
    private String status;
    private Double distance;
    private Double fare;
    private String otp;
    private String driverName;
    private String driverPhone;
    private String vehicleNumber;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private LocalDateTime createdAt;
}
