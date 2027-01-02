package com.roommateconnect.service;

import com.roommateconnect.exception.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class EmailThrottleService {

    private static final int MAX_REQUESTS = 3;
    private static final long WINDOW_SECONDS = 60 * 60;

    private record Window(int count, Instant since) {
        boolean expired() {
            return since.plusSeconds(WINDOW_SECONDS).isBefore(Instant.now());
        }
    }

    private final Map<String, Window> requests = new ConcurrentHashMap<>();

    public void check(String email) {
        requests.values().removeIf(Window::expired);

        String key = email.trim().toLowerCase(Locale.ROOT);
        Window window = requests.merge(key, new Window(1, Instant.now()),
                (old, first) -> new Window(old.count() + 1, old.since()));

        if (window.count() > MAX_REQUESTS) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS,
                    "Too many requests for this email. Try again in an hour.");
        }
    }
}
