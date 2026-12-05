package com.bilal.eventhub.eventhub.Controllers;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.bilal.eventhub.eventhub.DTOs.CreateUserRequestDto;
import com.bilal.eventhub.eventhub.DTOs.CreateUserResponseDto;
import com.bilal.eventhub.eventhub.DTOs.UserLoginDto;
import com.bilal.eventhub.eventhub.Models.EventModel;
import com.bilal.eventhub.eventhub.Models.UserModel;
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
    public ResponseEntity<String> getAllUsers(@RequestBody UserLoginDto user) {
return ResponseEntity.ok(userService.login(user));
    }

    @GetMapping("/api/auth/getall")
    public List<UserModel> getAllUsers() {
    return userService.findAll();
    }

    // @PutMapping
    // public void updateUser() {

    // }

    // @DeleteMapping
    // public void deleteUser() {

    // }
}
