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
public class BillingEvent implements Serializable {

    private Long billId;
    private Long rideId;
    private Long userId;
    private Long driverId;
    private Double totalFare;
    private String eventType;
    private LocalDateTime timestamp;
}
