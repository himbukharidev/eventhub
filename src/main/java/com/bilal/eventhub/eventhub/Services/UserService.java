package com.bilal.eventhub.eventhub.Services;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.bilal.eventhub.eventhub.DTOs.CreateUserRequestDto;
import com.bilal.eventhub.eventhub.DTOs.CreateUserResponseDto;
import com.bilal.eventhub.eventhub.DTOs.UpdateUserRequestDto;
import com.bilal.eventhub.eventhub.DTOs.UserLoginDto;
import com.bilal.eventhub.eventhub.Enums.UserRole;
import com.bilal.eventhub.eventhub.Models.UserModel;
import com.bilal.eventhub.eventhub.Principles.UserPrinciple;
import com.bilal.eventhub.eventhub.Repositories.BookingRepository;
import com.bilal.eventhub.eventhub.Repositories.EventRepository;
import com.bilal.eventhub.eventhub.Repositories.UserRepository;

/**
 * UserService
 */
@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EventRepository eventRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private JwtServices jwtService;

    private BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(12);

    private UserModel getLoggedInUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof UserPrinciple principle)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        return principle.getUser();
    }

    private void requireOwnerOrAdmin(Long targetUserId) {
        UserModel current = getLoggedInUser();
        if (current.getRole() != UserRole.ADMIN
                && !current.getUserId().equals(targetUserId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "You can only access your own account");
        }
    }

    private CreateUserResponseDto toResponse(UserModel user) {
        CreateUserResponseDto response = new CreateUserResponseDto();
        response.setUserId(user.getUserId());
        response.setUserName(user.getUserName());
        response.setUserEmail(user.getUserEmail());
        response.setRole(user.getRole());
        response.setCreatedAt(user.getCreatedAt());
        response.setUpdatedAt(user.getUpdatedAt());
        return response;
    }

    public CreateUserResponseDto add(CreateUserRequestDto user) {
        if (user.getRole() != UserRole.USER && user.getRole() != UserRole.ORGANIZER) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Role must be USER or ORGANIZER");
        }
        if (userRepository.existsByUserNameIgnoreCase(user.getUserName())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Username is already taken");
        }
        if (userRepository.existsByUserEmailIgnoreCase(user.getUserEmail())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Email is already registered");
        }
        user.setUserPassword(encoder.encode(user.getUserPassword()));
        UserModel userMain = new UserModel();
        userMain.setUserName(user.getUserName());
        userMain.setUserEmail(user.getUserEmail());
        userMain.setUserPassword(user.getUserPassword());
        userMain.setRole(user.getRole());
        UserModel savedUser = userRepository.save(userMain);

        return toResponse(savedUser);
    }

    public String login(UserLoginDto request) {

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getUserName(),
                        request.getUserPassword()));

        UserPrinciple principle = (UserPrinciple) authentication.getPrincipal();

        UserModel user = principle.getUser();

        return jwtService.generateToken(user);
    }

    public List<CreateUserResponseDto> findAll() {
        return userRepository.findAll().stream().map(this::toResponse).toList();
    }

    public CreateUserResponseDto getMe() {
        return toResponse(getLoggedInUser());
    }

    public CreateUserResponseDto getUser(Long id) {
        requireOwnerOrAdmin(id);
        UserModel user = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        return toResponse(user);
    }

    public CreateUserResponseDto updateMe(UpdateUserRequestDto dto) {
        return updateUser(getLoggedInUser().getUserId(), dto);
    }

    public CreateUserResponseDto updateUser(Long id, UpdateUserRequestDto dto) {
        UserModel current = getLoggedInUser();
        requireOwnerOrAdmin(id);
        UserModel user = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        boolean isAdmin = current.getRole() == UserRole.ADMIN;
        if (!isAdmin && dto.getRole() != null && dto.getRole() != user.getRole()) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Only an administrator can change roles");
        }
        if (userRepository.existsByUserNameIgnoreCaseAndUserIdNot(dto.getUserName(), id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Username is already taken");
        }
        if (userRepository.existsByUserEmailIgnoreCaseAndUserIdNot(dto.getUserEmail(), id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Email is already registered");
        }

        user.setUserName(dto.getUserName());
        user.setUserEmail(dto.getUserEmail());
        if (isAdmin && dto.getRole() != null) {
            user.setRole(dto.getRole());
        }
        if (dto.getUserPassword() != null && !dto.getUserPassword().isBlank()) {
            user.setUserPassword(encoder.encode(dto.getUserPassword()));
        }

        return toResponse(userRepository.save(user));
    }

    public boolean deleteMe() {
        return deleteUser(getLoggedInUser().getUserId());
    }

    public boolean deleteUser(Long id) {
        requireOwnerOrAdmin(id);
        UserModel user = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        if (eventRepository.existsByEventOrganizerId_UserId(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Cannot delete a user who still has events");
        }
        if (bookingRepository.existsByAttendeeUserId(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Cannot delete a user who still has bookings");
        }
        userRepository.delete(user);
        return true;
    }
}
