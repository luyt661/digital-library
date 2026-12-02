package com.library.member.dto;

import com.library.member.entity.Status;
import lombok.Data;

@Data
public class StatusUpdateRequest {
    private Status status;
}
