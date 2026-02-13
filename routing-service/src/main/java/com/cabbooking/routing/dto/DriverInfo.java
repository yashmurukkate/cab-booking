package com.cabbooking.routing.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DriverInfo {

    private Long id;
    private String name;
    private String email;
    private String phone;
    private String vehicleNumber;
    private Boolean available;
    private String status;
}
