package com.cardlink;

import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.List;

public record CardRequest(
        @NotBlank String occasion,
        @NotBlank String theme,
        @NotBlank @Size(max = 60) String recipientName,
        @NotBlank @Size(max = 60) String senderName,
        @NotBlank @Size(max = 2000) String message,
        @Min(1) @Max(9) Integer candles,
        String song,
        @Size(max = 500) String customSongUrl,
        List<String> photos,
        Instant unlockAt) {}
