package com.bilal.eventhub.eventhub.Services;

import com.bilal.eventhub.eventhub.Repositories.EventRepository;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import com.bilal.eventhub.eventhub.DTOs.CreateUserRequestDto;
import com.bilal.eventhub.eventhub.DTOs.CreateUserResponseDto;
import com.bilal.eventhub.eventhub.DTOs.UserLoginDto;
import com.bilal.eventhub.eventhub.Models.UserModel;
import com.bilal.eventhub.eventhub.Principles.UserPrinciple;
import com.bilal.eventhub.eventhub.Repositories.UserRepository;

import jakarta.validation.Valid;

/**
 * UserService
 */
@Service
public class UserService {
    

    @Autowired
    private UserRepository userRepository;

@Autowired 
private AuthenticationManager authenticationManager;

@Autowired 
private JwtServices jwtService;

    private BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(12);

  

    public CreateUserResponseDto add(CreateUserRequestDto user) {
        user.setUserPassword(encoder.encode(user.getUserPassword()));
        UserModel userMain = new UserModel();
        userMain.setUserName(user.getUserName());
        userMain.setUserEmail(user.getUserEmail());
        userMain.setUserPassword(user.getUserPassword());
        userMain.setRole(user.getRole());
        // System.out.println("USER ID: " + user.getUserId());
      UserModel savedUser =  userRepository.save(userMain);
        CreateUserResponseDto responseUser = new CreateUserResponseDto();
        responseUser.setUserName(savedUser.getUserName());
        responseUser.setUserEmail(savedUser.getUserEmail());
        responseUser.setRole(savedUser.getRole());
        responseUser.setCreatedAt(savedUser.getCreatedAt());
        responseUser.setUpdatedAt(savedUser.getUpdatedAt());
        
        return responseUser;

    }
public String login(UserLoginDto request) {

    Authentication authentication = authenticationManager.authenticate(
        new UsernamePasswordAuthenticationToken(
            request.getUserName(),
            request.getUserPassword()
        )
    );

    UserPrinciple principle = (UserPrinciple) authentication.getPrincipal();

    UserModel user = principle.getUser();

    return jwtService.generateToken(user);
}










    
    public List<UserModel> findAll() {
   return userRepository.findAll();
    }
}
