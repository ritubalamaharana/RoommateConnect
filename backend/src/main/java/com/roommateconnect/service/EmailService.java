package com.roommateconnect.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.HtmlUtils;

import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final String apiKey;
    private final String from;
    private final RestClient client;

    public EmailService(@Value("${app.mail.api-key:}") String apiKey,
                        @Value("${app.mail.from:}") String from) {
        this.apiKey = apiKey;
        this.from = from;
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(5));
        factory.setReadTimeout(Duration.ofSeconds(10));
        this.client = RestClient.builder().requestFactory(factory).build();
    }

    public void sendLink(String to, String name, String subject, String text, String link) {
        log.info("KEY CHECK: {} length={}", apiKey.substring(0, Math.min(8, apiKey.length())), apiKey.length());
        if (apiKey.isBlank()) {
            log.info("[EMAIL STUB] {} for {}: {}", subject, to, link);
            return;
        }
        String html = "<p>Hi " + HtmlUtils.htmlEscape(name) + ",</p><p>" + text + "</p>"
                + "<p><a href=\"" + link + "\">" + subject + "</a></p>"
                + "<p>If you did not ask for this, ignore this email.</p>";

        Map<String, Object> body = Map.of(
                "sender", Map.of("name", "RoomMate Connect", "email", from),
                "to", List.of(Map.of("email", to)),
                "subject", subject,
                "htmlContent", html);

        CompletableFuture.runAsync(() -> {
            try {
                client.post()
                        .uri("https://api.brevo.com/v3/smtp/email")
                        .header("api-key", apiKey)
                        .contentType(MediaType.APPLICATION_JSON)
                        .body(body)
                        .retrieve()
                        .toBodilessEntity();
            } catch (Exception e) {
                log.error("Email could not be sent: {}", e.getMessage());
            }
        });
    }
}