package com.carepoint.hospital.controller;

import com.carepoint.hospital.entity.Doctor;
import com.carepoint.hospital.repository.DoctorRepository;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/doctors")
public class DoctorController {
    private final DoctorRepository repository;

    public DoctorController(DoctorRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<Doctor> availableDoctors() {
        return repository.findByAvailableTrueOrderByDoctorNameAsc();
    }
}
