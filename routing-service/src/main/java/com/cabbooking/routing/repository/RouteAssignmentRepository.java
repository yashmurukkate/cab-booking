package com.cabbooking.routing.repository;

import com.cabbooking.routing.entity.RouteAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RouteAssignmentRepository extends JpaRepository<RouteAssignment, Long> {

    Optional<RouteAssignment> findByRideId(Long rideId);

    List<RouteAssignment> findByDriverId(Long driverId);
}
