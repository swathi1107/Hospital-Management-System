package com.carepoint.hospital.config;

import com.carepoint.hospital.entity.Doctor;
import com.carepoint.hospital.repository.DoctorRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataInitializer {
    @Bean
    CommandLineRunner seedDoctors(DoctorRepository repository) {
        return args -> {
            add(repository, "Dr. Ananya Rao", "General Medicine");
            add(repository, "Dr. Rahul Shetty", "Cardiology");
            add(repository, "Dr. Meera Nair", "Dermatology");
            add(repository, "Dr. Arjun Kumar", "Orthopedics");
            add(repository, "Dr. Priya Menon", "Pediatrics");
            add(repository, "Dr. Kiran Hegde", "Neurology");
        };
    }

    private void add(DoctorRepository repository, String name, String specialization) {
        if (repository.findAll().stream().noneMatch(d -> d.getDoctorName().equalsIgnoreCase(name))) {
            Doctor doctor = new Doctor();
            doctor.setDoctorName(name);
            doctor.setSpecialization(specialization);
            doctor.setAvailable(true);
            repository.save(doctor);
        }
    }
}
