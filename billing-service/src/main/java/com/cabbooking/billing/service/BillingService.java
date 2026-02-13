package com.cabbooking.billing.service;

import com.cabbooking.billing.dto.BillResponse;
import com.cabbooking.billing.dto.BillingEvent;
import com.cabbooking.billing.dto.RideEvent;
import com.cabbooking.billing.entity.Bill;
import com.cabbooking.billing.repository.BillRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BillingService {

    private static final Logger log = LoggerFactory.getLogger(BillingService.class);

    private final BillRepository billRepository;
    private final KafkaTemplate<String, BillingEvent> kafkaTemplate;

    @Value("${billing.base-fare}")
    private Double baseFare;

    @Value("${billing.per-km-rate}")
    private Double perKmRate;

    @Value("${billing.per-minute-rate}")
    private Double perMinuteRate;

    public void calculateAndSaveBill(RideEvent rideEvent) {
        log.info("Calculating bill for ride: {}", rideEvent.getRideId());

        // Check if bill already exists
        if (billRepository.findByRideId(rideEvent.getRideId()).isPresent()) {
            log.warn("Bill already exists for ride: {}", rideEvent.getRideId());
            return;
        }

        Double distance = rideEvent.getDistance() != null ? rideEvent.getDistance() : 0.0;
        long durationMinutes = 15; // Default duration estimate
        
        Double distanceFare = distance * perKmRate;
        Double timeFare = durationMinutes * perMinuteRate;
        Double totalFare = baseFare + distanceFare + timeFare;

        Bill bill = Bill.builder()
                .rideId(rideEvent.getRideId())
                .userId(rideEvent.getUserId())
                .driverId(rideEvent.getDriverId())
                .baseFare(baseFare)
                .distanceFare(distanceFare)
                .timeFare(timeFare)
                .totalFare(Math.round(totalFare * 100.0) / 100.0)
                .distance(distance)
                .durationMinutes(durationMinutes)
                .status("GENERATED")
                .build();

        bill = billRepository.save(bill);
        log.info("Bill generated: id={}, total={}", bill.getId(), bill.getTotalFare());

        // Publish billing event for notification
        BillingEvent billingEvent = BillingEvent.builder()
                .billId(bill.getId())
                .rideId(bill.getRideId())
                .userId(bill.getUserId())
                .driverId(bill.getDriverId())
                .totalFare(bill.getTotalFare())
                .eventType("BILL_GENERATED")
                .timestamp(LocalDateTime.now())
                .build();

        kafkaTemplate.send("billing-events", String.valueOf(bill.getRideId()), billingEvent);
    }

    public BillResponse getBillByRideId(Long rideId) {
        Bill bill = billRepository.findByRideId(rideId)
                .orElseThrow(() -> new RuntimeException("Bill not found for ride: " + rideId));
        return mapToResponse(bill);
    }

    public List<BillResponse> getBillsByUserId(Long userId) {
        return billRepository.findByUserId(userId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<BillResponse> getAllBills() {
        return billRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public BillResponse payBill(Long billId) {
        Bill bill = billRepository.findById(billId)
                .orElseThrow(() -> new RuntimeException("Bill not found with id: " + billId));

        if ("PAID".equals(bill.getStatus())) {
            return mapToResponse(bill);
        }

        bill.setStatus("PAID");
        bill = billRepository.save(bill);
        log.info("Bill {} marked as PAID", billId);

        // Publish payment event
        BillingEvent billingEvent = BillingEvent.builder()
                .billId(bill.getId())
                .rideId(bill.getRideId())
                .userId(bill.getUserId())
                .driverId(bill.getDriverId())
                .totalFare(bill.getTotalFare())
                .eventType("BILL_PAID")
                .timestamp(LocalDateTime.now())
                .build();

        kafkaTemplate.send("billing-events", String.valueOf(bill.getRideId()), billingEvent);

        return mapToResponse(bill);
    }

    private BillResponse mapToResponse(Bill bill) {
        return BillResponse.builder()
                .id(bill.getId())
                .rideId(bill.getRideId())
                .userId(bill.getUserId())
                .driverId(bill.getDriverId())
                .baseFare(bill.getBaseFare())
                .distanceFare(bill.getDistanceFare())
                .timeFare(bill.getTimeFare())
                .totalFare(bill.getTotalFare())
                .distance(bill.getDistance())
                .durationMinutes(bill.getDurationMinutes())
                .status(bill.getStatus())
                .createdAt(bill.getCreatedAt())
                .build();
    }
}
