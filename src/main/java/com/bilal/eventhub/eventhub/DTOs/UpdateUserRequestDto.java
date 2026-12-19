package com.bilal.eventhub.eventhub.DTOs;

import com.bilal.eventhub.eventhub.Enums.UserRole;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UpdateUserRequestDto {
    @NotBlank
    @Size(min = 5, max = 25)
    private String userName;

    @NotBlank
    @Email
    private String userEmail;

    private String userPassword;

    private UserRole role;
}
