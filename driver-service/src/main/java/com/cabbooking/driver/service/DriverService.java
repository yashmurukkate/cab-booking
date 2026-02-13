package com.cabbooking.driver.service;

import com.cabbooking.driver.dto.DriverRequest;
import com.cabbooking.driver.dto.DriverResponse;
import com.cabbooking.driver.entity.Driver;
import com.cabbooking.driver.entity.DriverStatus;
import com.cabbooking.driver.exception.DriverAlreadyExistsException;
import com.cabbooking.driver.exception.ResourceNotFoundException;
import com.cabbooking.driver.repository.DriverRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DriverService {

    private static final Logger log = LoggerFactory.getLogger(DriverService.class);

    private final DriverRepository driverRepository;

    public DriverResponse registerDriver(DriverRequest request) {
        log.info("Registering driver with email: {}", request.getEmail());

        if (driverRepository.existsByEmail(request.getEmail())) {
            throw new DriverAlreadyExistsException("Driver with email " + request.getEmail() + " already exists");
        }
        if (driverRepository.existsByVehicleNumber(request.getVehicleNumber())) {
            throw new DriverAlreadyExistsException("Vehicle number " + request.getVehicleNumber() + " already registered");
        }
        if (driverRepository.existsByLicenseNumber(request.getLicenseNumber())) {
            throw new DriverAlreadyExistsException("License number " + request.getLicenseNumber() + " already registered");
        }

        Driver driver = Driver.builder()
                .name(request.getName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .vehicleNumber(request.getVehicleNumber())
                .licenseNumber(request.getLicenseNumber())
                .available(true)
                .status(DriverStatus.ACTIVE)
                .build();

        driver = driverRepository.save(driver);
        log.info("Driver registered successfully with id: {}", driver.getId());

        return mapToResponse(driver);
    }

    public DriverResponse getDriverById(Long id) {
        Driver driver = driverRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Driver not found with id: " + id));
        return mapToResponse(driver);
    }

    public List<DriverResponse> getAllDrivers() {
        return driverRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<DriverResponse> getAvailableDrivers() {
        return driverRepository.findByAvailableTrue().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public DriverResponse toggleAvailability(Long id) {
        Driver driver = driverRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Driver not found with id: " + id));

        driver.setAvailable(!driver.getAvailable());
        driver = driverRepository.save(driver);
        log.info("Driver {} availability toggled to {}", id, driver.getAvailable());

        return mapToResponse(driver);
    }

    public DriverResponse updateDriverStatus(Long id, String status) {
        Driver driver = driverRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Driver not found with id: " + id));

        driver.setStatus(DriverStatus.valueOf(status));
        if (status.equals("ON_RIDE")) {
            driver.setAvailable(false);
        }
        driver = driverRepository.save(driver);
        log.info("Driver {} status updated to {}", id, status);

        return mapToResponse(driver);
    }

    public DriverResponse updateLocation(Long id, Double latitude, Double longitude) {
        Driver driver = driverRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Driver not found with id: " + id));

        driver.setCurrentLatitude(latitude);
        driver.setCurrentLongitude(longitude);
        driver = driverRepository.save(driver);

        return mapToResponse(driver);
    }

    private DriverResponse mapToResponse(Driver driver) {
        return DriverResponse.builder()
                .id(driver.getId())
                .name(driver.getName())
                .email(driver.getEmail())
                .phone(driver.getPhone())
                .vehicleNumber(driver.getVehicleNumber())
                .licenseNumber(driver.getLicenseNumber())
                .available(driver.getAvailable())
                .status(driver.getStatus().name())
                .currentLatitude(driver.getCurrentLatitude())
                .currentLongitude(driver.getCurrentLongitude())
                .build();
    }
}
