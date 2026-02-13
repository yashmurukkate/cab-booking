package com.cabbooking.driver.controller;

import com.cabbooking.driver.dto.DriverRequest;
import com.cabbooking.driver.dto.DriverResponse;
import com.cabbooking.driver.service.DriverService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/drivers")
@RequiredArgsConstructor
public class DriverController {

    private static final Logger log = LoggerFactory.getLogger(DriverController.class);

    private final DriverService driverService;

    @PostMapping("/register")
    public ResponseEntity<DriverResponse> registerDriver(@Valid @RequestBody DriverRequest request) {
        log.info("Driver registration request for: {}", request.getEmail());
        DriverResponse response = driverService.registerDriver(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<DriverResponse> getDriverById(@PathVariable Long id) {
        return ResponseEntity.ok(driverService.getDriverById(id));
    }

    @GetMapping
    public ResponseEntity<List<DriverResponse>> getAllDrivers() {
        return ResponseEntity.ok(driverService.getAllDrivers());
    }

    @GetMapping("/available")
    public ResponseEntity<List<DriverResponse>> getAvailableDrivers() {
        return ResponseEntity.ok(driverService.getAvailableDrivers());
    }

    @PutMapping("/{id}/toggle-availability")
    public ResponseEntity<DriverResponse> toggleAvailability(@PathVariable Long id) {
        return ResponseEntity.ok(driverService.toggleAvailability(id));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<DriverResponse> updateStatus(@PathVariable Long id, @RequestParam String status) {
        return ResponseEntity.ok(driverService.updateDriverStatus(id, status));
    }

    @PutMapping("/{id}/location")
    public ResponseEntity<DriverResponse> updateLocation(
            @PathVariable Long id,
            @RequestParam Double latitude,
            @RequestParam Double longitude) {
        return ResponseEntity.ok(driverService.updateLocation(id, latitude, longitude));
    }
}
