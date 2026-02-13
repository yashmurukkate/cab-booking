package com.cabbooking.billing.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "bills")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Bill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private Long rideId;

    @Column(nullable = false)
    private Long userId;

    private Long driverId;

    @Column(nullable = false)
    private Double baseFare;

    @Column(nullable = false)
    private Double distanceFare;

    @Column(nullable = false)
    private Double timeFare;

    @Column(nullable = false)
    private Double totalFare;

    private Double distance;

    private Long durationMinutes;

    @Column(nullable = false)
    @Builder.Default
    private String status = "GENERATED";

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;
}
