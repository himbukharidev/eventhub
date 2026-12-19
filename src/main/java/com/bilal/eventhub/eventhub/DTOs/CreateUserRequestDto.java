package com.bilal.eventhub.eventhub.DTOs;

import com.bilal.eventhub.eventhub.Enums.UserRole;

import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreateUserRequestDto {
    @NotBlank
    @Size(min = 5, max = 25)
    private String userName;

    @NotBlank
    @Email
    private String userEmail;

    @NotBlank
    // @Size(min = 6, max = 20)
    private String userPassword;

    @Enumerated(EnumType.STRING)
    @NotNull
    private UserRole role;
}
