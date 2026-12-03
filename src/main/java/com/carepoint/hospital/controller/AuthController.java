package com.carepoint.hospital.controller;

import com.carepoint.hospital.entity.AppUser;
import com.carepoint.hospital.service.AuthService;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {
    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    public record AuthRequest(@NotBlank String username, @NotBlank String password) {}

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> register(@RequestBody AuthRequest request, HttpSession session) {
        AppUser user = authService.register(request.username(), request.password());
        session.setAttribute("userId", user.getId());
        session.setAttribute("username", user.getUsername());
        return Map.of("username", user.getUsername(), "message", "Registration successful");
    }

    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody AuthRequest request, HttpSession session) {
        AppUser user = authService.login(request.username(), request.password());
        session.setAttribute("userId", user.getId());
        session.setAttribute("username", user.getUsername());
        return Map.of("username", user.getUsername(), "message", "Login successful");
    }

    @GetMapping("/me")
    public Map<String, Object> me(HttpSession session) {
        Object username = session.getAttribute("username");
        if (username == null) {
            throw new org.springframework.web.server.ResponseStatusException(HttpStatus.UNAUTHORIZED, "Not logged in");
        }
        return Map.of("username", username);
    }

    @PostMapping("/logout")
    public Map<String, String> logout(HttpSession session) {
        session.invalidate();
        return Map.of("message", "Logged out");
    }
}
