package com.carepoint.hospital.controller;

import com.carepoint.hospital.repository.DoctorRepository;
import com.carepoint.hospital.service.PatientService;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/dashboard")
public class DashboardController {
    private final PatientService patients;
    private final DoctorRepository doctors;

    public DashboardController(PatientService patients, DoctorRepository doctors) {
        this.patients = patients;
        this.doctors = doctors;
    }

    @GetMapping("/summary")
    public Map<String, Object> summary() {
        Map<String, Object> result = patients.summary();
        result.put("totalDoctors", doctors.count());
        return result;
    }
}
