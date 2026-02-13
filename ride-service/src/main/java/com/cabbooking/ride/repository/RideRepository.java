package com.cabbooking.ride.repository;

import com.cabbooking.ride.entity.Ride;
import com.cabbooking.ride.entity.RideStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RideRepository extends JpaRepository<Ride, Long> {

    List<Ride> findByUserId(Long userId);

    List<Ride> findByDriverId(Long driverId);

    boolean existsByUserIdAndStatusIn(Long userId, java.util.List<com.cabbooking.ride.entity.RideStatus> statuses);

    List<Ride> findByStatus(RideStatus status);

    List<Ride> findByUserIdOrderByCreatedAtDesc(Long userId);

    List<Ride> findByUserIdAndStatusIn(Long userId, List<RideStatus> statuses);
}
