package com.bilal.eventhub.eventhub.Services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import com.bilal.eventhub.eventhub.Models.UserModel;
import com.bilal.eventhub.eventhub.Repositories.UserRepository;

/**
 * UserService
 */
@Service
public class UserService {
    @Autowired
    private UserRepository userRepository;
private BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(12);
    public UserModel add(UserModel user) {

    user.setUserPassword(encoder.encode(user.getUserPassword()));
System.out.println("USER ID: " + user.getUserId());
       return userRepository.save(user);
    }
}
