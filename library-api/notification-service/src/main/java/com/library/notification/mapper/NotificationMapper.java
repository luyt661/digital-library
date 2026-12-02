package com.library.notification.mapper;
import com.library.notification.dto.*;
import com.library.notification.entity.*;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface NotificationMapper {
    NotificationPreferenceDto toDto(NotificationPreference entity);
    NotificationPreference toEntity(NotificationPreferenceDto dto);
    
    NotificationDto toDto(Notification entity);
}
