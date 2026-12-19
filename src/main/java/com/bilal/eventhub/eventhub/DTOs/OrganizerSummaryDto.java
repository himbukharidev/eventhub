package com.bilal.eventhub.eventhub.DTOs;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrganizerSummaryDto {
    private Long userId;
    private String userName;
}
