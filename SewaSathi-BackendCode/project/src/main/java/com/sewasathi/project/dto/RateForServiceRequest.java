package com.sewasathi.project.dto;

import lombok.Data;

@Data
public class RateForServiceRequest {

    private String serviceName;
    private Double rate;
}