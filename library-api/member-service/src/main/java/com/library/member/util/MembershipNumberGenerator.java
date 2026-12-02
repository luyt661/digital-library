package com.library.member.util;

import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
public class MembershipNumberGenerator {

    private static final String PREFIX = "MEM-";

    public String generate() {
        return PREFIX + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }
}
