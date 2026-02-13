package com.cabbooking.billing.repository;

import com.cabbooking.billing.entity.Bill;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BillRepository extends JpaRepository<Bill, Long> {

    Optional<Bill> findByRideId(Long rideId);

    List<Bill> findByUserId(Long userId);

    List<Bill> findByDriverId(Long driverId);
}
