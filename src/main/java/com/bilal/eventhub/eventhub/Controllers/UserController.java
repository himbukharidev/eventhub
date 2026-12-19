package com.bilal.eventhub.eventhub.Controllers;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.bilal.eventhub.eventhub.DTOs.CreateUserRequestDto;
import com.bilal.eventhub.eventhub.DTOs.CreateUserResponseDto;
import com.bilal.eventhub.eventhub.DTOs.UpdateUserRequestDto;
import com.bilal.eventhub.eventhub.DTOs.UserLoginDto;
import com.bilal.eventhub.eventhub.Services.UserService;

import jakarta.validation.Valid;

@RestController
public class UserController {
    @Autowired
    private UserService userService;

    @PostMapping("/api/auth/register")
    public ResponseEntity<CreateUserResponseDto> addUser(@Valid @RequestBody CreateUserRequestDto user) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(userService.add(user));
    }

    @PostMapping("/api/auth/login")
    public ResponseEntity<String> login(@RequestBody UserLoginDto user) {
        return ResponseEntity.ok(userService.login(user));
    }

    @GetMapping("/api/auth/getall")
    public List<CreateUserResponseDto> getAllUsers() {
        return userService.findAll();
    }

    @GetMapping("/api/users/me")
    public CreateUserResponseDto getMe() {
        return userService.getMe();
    }

    @PutMapping("/api/users/me")
    public CreateUserResponseDto updateMe(@Valid @RequestBody UpdateUserRequestDto dto) {
        return userService.updateMe(dto);
    }

    @DeleteMapping("/api/users/me")
    public boolean deleteMe() {
        return userService.deleteMe();
    }

    @GetMapping("/api/users/{id}")
    public CreateUserResponseDto getUser(@PathVariable Long id) {
        return userService.getUser(id);
    }

    @PutMapping("/api/users/{id}")
    public CreateUserResponseDto updateUser(@PathVariable Long id,
            @Valid @RequestBody UpdateUserRequestDto dto) {
        return userService.updateUser(id, dto);
    }

    @DeleteMapping("/api/users/{id}")
    public boolean deleteUser(@PathVariable Long id) {
        return userService.deleteUser(id);
    }
}
