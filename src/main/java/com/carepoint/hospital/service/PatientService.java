package com.carepoint.hospital.service;

import com.carepoint.hospital.entity.Patient;
import com.carepoint.hospital.repository.PatientRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;

@Service
public class PatientService {
    private final PatientRepository repository;

    public PatientService(PatientRepository repository) {
        this.repository = repository;
    }

    public List<Patient> findAll() {
        return repository.findAll();
    }

    public Patient findById(Integer id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Patient not found"));
    }

    public Patient create(Patient patient) {
        patient.setPatientId(null);
        return repository.save(patient);
    }

    public Patient update(Integer id, Patient patient) {
        Patient existing = findById(id);
        existing.setPatientName(patient.getPatientName());
        existing.setAge(patient.getAge());
        existing.setGender(patient.getGender());
        existing.setAdmissionDate(patient.getAdmissionDate());
        existing.setAilment(patient.getAilment());
        existing.setAssignedDoctor(patient.getAssignedDoctor());
        return repository.save(existing);
    }

    public void delete(Integer id) {
        repository.delete(findById(id));
    }

    public List<Patient> byDates(LocalDate start, LocalDate end) {
        if (start == null || end == null || end.isBefore(start)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Select a valid date range");
        }
        return repository.findByAdmissionDateBetween(start, end);
    }

    public List<Patient> byAilment(String ailment) {
        if (ailment == null || ailment.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ailment keyword is required");
        }
        return repository.findByAilmentContainingIgnoreCase(ailment.trim());
    }

    public List<Patient> byDoctor(String doctor) {
        if (doctor == null || doctor.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Doctor name is required");
        }
        return repository.findByAssignedDoctorIgnoreCase(doctor.trim());
    }

    public Map<String, Long> doctorCounts() {
        return repository.findAll().stream()
                .collect(Collectors.groupingBy(Patient::getAssignedDoctor, TreeMap::new, Collectors.counting()));
    }

    public Map<String, Object> summary() {
        Map<String, Object> result = new TreeMap<>();
        result.put("totalPatients", repository.count());
        result.put("todayAdmissions", repository.countByAdmissionDate(LocalDate.now()));
        return result;
    }
}
