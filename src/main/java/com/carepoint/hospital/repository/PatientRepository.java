package com.carepoint.hospital.repository;

import com.carepoint.hospital.entity.Patient;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface PatientRepository extends JpaRepository<Patient, Integer> {
    List<Patient> findByAdmissionDateBetween(LocalDate startDate, LocalDate endDate);
    List<Patient> findByAilmentContainingIgnoreCase(String ailment);
    List<Patient> findByAssignedDoctorIgnoreCase(String doctorName);
    long countByAdmissionDate(LocalDate admissionDate);
    long countByAssignedDoctorIgnoreCase(String doctorName);
}
