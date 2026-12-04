package com.bilal.eventhub.eventhub.Services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.bilal.eventhub.eventhub.Models.UserModel;
import com.bilal.eventhub.eventhub.Principles.UserPrinciple;
import com.bilal.eventhub.eventhub.Repositories.UserRepository;

@Service
public class MyUserDetailsService implements UserDetailsService {

  @Autowired
  private UserRepository repository;

  @Override
  public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
    UserModel user = repository.findByUserName(username);
    if (user == null) {
      throw new UsernameNotFoundException("User not found: " + username);
    }
    return new UserPrinciple(user);
  }

}
