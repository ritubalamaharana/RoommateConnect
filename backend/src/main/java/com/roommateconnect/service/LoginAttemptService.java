package com.roommateconnect.service;

import com.roommateconnect.exception.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class LoginAttemptService {

    private static final int MAX_FAILURES = 5;
    private static final long LOCK_SECONDS = 15 * 60;

    private record Attempts(int count, Instant since) {
        boolean expired() {
            return since.plusSeconds(LOCK_SECONDS).isBefore(Instant.now());
        }
    }

    private final Map<String, Attempts> failures = new ConcurrentHashMap<>();

    public void check(String email) {
        Attempts a = failures.get(email);
        if (a != null && !a.expired() && a.count() >= MAX_FAILURES) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS,
                    "Too many wrong attempts. Try again in 15 minutes.");
        }
    }

    public void failed(String email) {
        failures.merge(email, new Attempts(1, Instant.now()),
                (old, first) -> old.expired() ? first : new Attempts(old.count() + 1, old.since()));
    }

    public void succeeded(String email) {
        failures.remove(email);
    }
}