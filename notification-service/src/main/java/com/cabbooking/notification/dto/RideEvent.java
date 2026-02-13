package com.cabbooking.notification.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RideEvent implements Serializable {

    private Long rideId;
    private Long userId;
    private Long driverId;
    private String pickupLocation;
    private String dropLocation;
    private String status;
    private Double distance;
    private Double fare;
    private String eventType;
    private LocalDateTime timestamp;
}
