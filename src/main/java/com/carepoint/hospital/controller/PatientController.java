package com.carepoint.hospital.controller;

import com.carepoint.hospital.entity.Patient;
import com.carepoint.hospital.service.PatientService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/patients")
public class PatientController {
    private final PatientService service;

    public PatientController(PatientService service) {
        this.service = service;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Patient create(@Valid @RequestBody Patient patient) {
        return service.create(patient);
    }

    @GetMapping
    public List<Patient> all() {
        return service.findAll();
    }

    @GetMapping("/{patientId}")
    public Patient byId(@PathVariable Integer patientId) {
        return service.findById(patientId);
    }

    @PutMapping("/{patientId}")
    public Patient update(@PathVariable Integer patientId, @Valid @RequestBody Patient patient) {
        return service.update(patientId, patient);
    }

    @DeleteMapping("/{patientId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Integer patientId) {
        service.delete(patientId);
    }

    @GetMapping("/reports/admissions")
    public List<Patient> admissions(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end) {
        return service.byDates(start, end);
    }

    @GetMapping("/reports/ailment")
    public List<Patient> ailment(@RequestParam String ailment) {
        return service.byAilment(ailment);
    }

    @GetMapping("/reports/doctor")
    public List<Patient> doctor(@RequestParam String doctor) {
        return service.byDoctor(doctor);
    }

    @GetMapping("/reports/doctor-counts")
    public Map<String, Long> doctorCounts() {
        return service.doctorCounts();
    }
}
