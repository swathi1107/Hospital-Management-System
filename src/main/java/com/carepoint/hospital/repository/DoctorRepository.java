package com.carepoint.hospital.repository;

import com.carepoint.hospital.entity.Doctor;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DoctorRepository extends JpaRepository<Doctor, Integer> {
    List<Doctor> findByAvailableTrueOrderByDoctorNameAsc();
}
