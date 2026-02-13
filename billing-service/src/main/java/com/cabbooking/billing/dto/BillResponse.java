package com.cabbooking.billing.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BillResponse {

    private Long id;
    private Long rideId;
    private Long userId;
    private Long driverId;
    private Double baseFare;
    private Double distanceFare;
    private Double timeFare;
    private Double totalFare;
    private Double distance;
    private Long durationMinutes;
    private String status;
    private LocalDateTime createdAt;
}
