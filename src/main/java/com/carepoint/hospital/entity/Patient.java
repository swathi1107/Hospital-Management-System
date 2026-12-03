package com.carepoint.hospital.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.time.LocalDate;

@Entity
@Table(name = "Patients")
public class Patient {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "PatientID")
    private Integer patientId;

    @NotBlank(message = "Patient name is required")
    @Pattern(regexp = "^[A-Za-z]+([ .'-][A-Za-z]+)*$", message = "Patient name must contain letters only")
    @Size(max = 100, message = "Patient name cannot exceed 100 characters")
    @Column(name = "PatientName", nullable = false, length = 100)
    private String patientName;

    @NotNull(message = "Age is required")
    @Min(value = 0, message = "Age must be at least 0")
    @Max(value = 120, message = "Age cannot exceed 120")
    @Column(name = "Age", nullable = false)
    private Integer age;

    @NotBlank(message = "Gender is required")
    @Pattern(regexp = "(?i)Male|Female|Other", message = "Select a valid gender")
    @Column(name = "Gender", nullable = false, length = 10)
    private String gender;

    @NotNull(message = "Admission date is required")
    @PastOrPresent(message = "Admission date cannot be in the future")
    @Column(name = "AdmissionDate", nullable = false)
    private LocalDate admissionDate;

    @NotBlank(message = "Ailment is required")
    @Size(max = 255, message = "Ailment cannot exceed 255 characters")
    @Column(name = "Ailment", nullable = false, length = 255)
    private String ailment;

    @NotBlank(message = "Assigned doctor is required")
    @Pattern(regexp = "(?i)^(Dr\\. ?)?[A-Za-z]+([ .'-][A-Za-z]+)*$", message = "Select a valid doctor name")
    @Size(max = 100, message = "Doctor name cannot exceed 100 characters")
    @Column(name = "AssignedDoctor", nullable = false, length = 100)
    private String assignedDoctor;

    public Integer getPatientId() { return patientId; }
    public void setPatientId(Integer patientId) { this.patientId = patientId; }
    public String getPatientName() { return patientName; }
    public void setPatientName(String patientName) { this.patientName = patientName == null ? null : patientName.trim(); }
    public Integer getAge() { return age; }
    public void setAge(Integer age) { this.age = age; }
    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }
    public LocalDate getAdmissionDate() { return admissionDate; }
    public void setAdmissionDate(LocalDate admissionDate) { this.admissionDate = admissionDate; }
    public String getAilment() { return ailment; }
    public void setAilment(String ailment) { this.ailment = ailment == null ? null : ailment.trim(); }
    public String getAssignedDoctor() { return assignedDoctor; }
    public void setAssignedDoctor(String assignedDoctor) { this.assignedDoctor = assignedDoctor == null ? null : assignedDoctor.trim(); }
}
