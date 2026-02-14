package com.cabbooking.driver.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DriverResponse {

    private Long id;
    private String name;
    private String email;
    private String phone;
    private String vehicleNumber;
    private String licenseNumber;
    private Boolean available;
    private String status;
    private Double currentLatitude;
    private Double currentLongitude;
    private String vehicleType;
}
