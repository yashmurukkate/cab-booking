package com.cabbooking.billing.controller;

import com.cabbooking.billing.dto.BillResponse;
import com.cabbooking.billing.service.BillingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.cabbooking.billing.dto.RideEvent;
import java.util.List;

@RestController
@RequestMapping("/api/billing")
@RequiredArgsConstructor
public class BillingController {

    private final BillingService billingService;

    @PostMapping("/create")
    public ResponseEntity<Void> createBill(@RequestBody RideEvent rideEvent) {
        billingService.calculateAndSaveBill(rideEvent);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/ride/{rideId}")
    public ResponseEntity<BillResponse> getBillByRideId(@PathVariable Long rideId) {
        return ResponseEntity.ok(billingService.getBillByRideId(rideId));
    }

    @PutMapping("/{billId}/pay")
    public ResponseEntity<BillResponse> payBill(@PathVariable Long billId) {
        return ResponseEntity.ok(billingService.payBill(billId));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<BillResponse>> getBillsByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(billingService.getBillsByUserId(userId));
    }

    @GetMapping
    public ResponseEntity<List<BillResponse>> getAllBills() {
        return ResponseEntity.ok(billingService.getAllBills());
    }
}
