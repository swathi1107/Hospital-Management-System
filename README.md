# Hospital Management System

**Live Project:** https://hospital-management-system-production-d18a83d0.up.railway.app

**GitHub Repository:** https://github.com/swathi1107/Hospital-Management-System
# CarePoint Hospital Management System

A simple full-stack Hospital Management System mini project built with:
- Frontend: HTML5, Bootstrap 5, Vanilla JavaScript (`fetch()`)
- Backend: Java 21, Spring Boot 3.5.6 REST API
- Persistence: Spring Data JPA
- Database: MySQL

## Features

- Admin registration, login and logout (passwords stored as BCrypt hashes; session-based API access).
- Dashboard showing total patients, available doctors and today's admissions.
- Patient CRUD: create, list, fetch by ID, update and delete.
- Patient name validation: digits are removed while typing and the backend rejects invalid names.
- Age validation: integer from 0 to 120.
- Gender, disease and available-doctor dropdowns.
- Patient reports:
  - Admission date range: `GET /api/v1/patients/reports/admissions?start=YYYY-MM-DD&end=YYYY-MM-DD`
  - Ailment: `GET /api/v1/patients/reports/ailment?ailment=Fever`
  - Doctor: `GET /api/v1/patients/reports/doctor?doctor=Dr.%20Ananya%20Rao`
  - Doctor-wise counts: `GET /api/v1/patients/reports/doctor-counts`
- Print report and choose "Save as PDF" in the browser print dialog.

## Requirements

- JDK 21
- Maven 3.9+
- MySQL 8+
- Spring Tool Suite (STS) or Eclipse

## Database setup

1. Start MySQL Server.
2. Open MySQL Workbench or the MySQL command line.
3. Run the SQL in `database/carepoint_hospital.sql`, or run:
   `CREATE DATABASE carepoint_hospital;`
4. Open `src/main/resources/application.properties`.
5. Set your MySQL username and password. By default, username is `root` and password is blank.
   You can also set environment variables `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD`.

## Run in STS

1. Extract the ZIP file.
2. Open STS.
3. Choose **File → Import → Maven → Existing Maven Projects**.
4. Browse to the extracted `CarePoint-Hospital-Management` folder.
5. Select the project and click **Finish**.
6. Wait for Maven dependencies to download.
7. Open `CarePointApplication.java`.
8. Right-click → **Run As → Spring Boot App**.
9. Open `http://localhost:8084` in your browser.

## First login

1. The first screen is the login page.
2. Select **Create account** to register your administrator username and password.
3. After registration, the dashboard opens.
4. Next time, use your credentials to log in.

Registration is open in this educational mini-project. For a real deployment, restrict account creation to an administrator and use HTTPS.

## REST API summary

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/v1/auth/register` | Register admin account |
| POST | `/api/v1/auth/login` | Login |
| POST | `/api/v1/auth/logout` | Logout |
| GET | `/api/v1/auth/me` | Current session |
| GET | `/api/v1/dashboard/summary` | Dashboard summary |
| GET | `/api/v1/doctors` | Available doctors |
| POST | `/api/v1/patients` | Add patient (201) |
| GET | `/api/v1/patients` | List patients (200) |
| GET | `/api/v1/patients/{patientId}` | Get patient by ID |
| PUT | `/api/v1/patients/{patientId}` | Update patient |
| DELETE | `/api/v1/patients/{patientId}` | Delete patient (204) |
| GET | `/api/v1/patients/reports/admissions` | Admission date report |
| GET | `/api/v1/patients/reports/ailment` | Ailment report |
| GET | `/api/v1/patients/reports/doctor` | Doctor report |
| GET | `/api/v1/patients/reports/doctor-counts` | Doctor-wise patient count |

All patient and dashboard APIs require a logged-in session.

## Backend architecture

`Controller → Service → Repository → MySQL`

- `PatientController`: REST endpoints and HTTP status codes.
- `PatientService`: patient business logic and report queries.
- `PatientRepository`: Spring Data JPA queries.
- `Patient`: entity mapped to the required `Patients` table.
- `AuthController` / `AuthService`: registration and login.
- `DoctorController` / `DoctorRepository`: available doctor dropdown data.
- `GlobalExceptionHandler`: readable validation and API errors.

## Notes

- The required patient table columns follow the uploaded mini-project specification.
- The doctor table is seeded with sample doctor entries the first time the application runs. Edit `DataInitializer.java` to change these sample doctors.
- Disease choices are a controlled dropdown list in `src/main/resources/static/js/app.js`.
- Reports use the required report endpoints. "Print / Save PDF" opens the browser print dialog; select **Save as PDF**.
- Appointment, pharmacy, laboratory, billing, ward and bed modules are intentionally not included because they are not part of the Hospital Management System requirements in the supplied mini-project specification. They can be added as separate modules if your guide requires them.
- ## Project Screenshots

### 1. Login Page
![Login Page](screenshots/LoginPage.png)

### 2. Registration Page
![Registration Page](screenshots/Registerationpage.png)

### 3. Main Dashboard
![Main Dashboard](screenshots/MainDashboard.png)

### 4. Patient Management
![Patient Management](screenshots/Patient.png)

### 5. Doctors
![Doctors](screenshots/Doctors.png)

### 6. Patient Reports
![Patient Reports](screenshots/ReportField.png)
