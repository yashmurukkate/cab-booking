package com.cabbooking.routing.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "route_assignments")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RouteAssignment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long rideId;

    @Column(nullable = false)
    private Long driverId;

    private String pickupLocation;

    private String dropLocation;

    @Column(nullable = false)
    @Builder.Default
    private String status = "ASSIGNED";

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime assignedAt;
}
