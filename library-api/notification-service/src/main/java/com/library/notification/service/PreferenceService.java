package com.library.notification.service;

import com.library.notification.dto.NotificationPreferenceDto;
import com.library.notification.entity.NotificationPreference;
import com.library.notification.mapper.NotificationMapper;
import com.library.notification.repository.NotificationPreferenceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class PreferenceService {
    private final NotificationPreferenceRepository repository;
    private final NotificationMapper mapper;

    public NotificationPreferenceDto getPreference(Integer memberId) {
        NotificationPreference pref = repository.findById(memberId).orElseGet(() -> {
            NotificationPreference newPref = new NotificationPreference();
            newPref.setMemberId(memberId);
            newPref.setEmailEnabled(true);
            newPref.setInAppEnabled(true);
            return repository.save(newPref);
        });
        return mapper.toDto(pref);
    }

    public NotificationPreferenceDto updatePreference(Integer memberId, NotificationPreferenceDto dto) {
        NotificationPreference pref = repository.findById(memberId).orElseGet(NotificationPreference::new);
        pref.setMemberId(memberId);
        pref.setEmailEnabled(dto.getEmailEnabled());
        pref.setInAppEnabled(dto.getInAppEnabled());
        return mapper.toDto(repository.save(pref));
    }
}
