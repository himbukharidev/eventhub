package com.bilal.eventhub.eventhub.DTOs;

import java.time.LocalDateTime;

import com.bilal.eventhub.eventhub.Enums.EventCategory;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreateUpdateEventDto {
        @NotBlank
    @Size(min = 1, max = 40)
    private String eventName;
    @NotBlank
    @Size(min = 10, max = 40)
    private String eventDescription;
    @NotBlank
    private String eventVenue;
    @NotNull
    @Future
    private LocalDateTime eventStartTime;
    @NotNull
    private EventCategory eventCategory;
    @NotNull
    @Min(2)
    @Max(50000)
    private Integer eventCapacity;
    @NotNull
    @DecimalMin("200.0")
    @DecimalMax("20000.0")
    private Double eventPrice;
}
