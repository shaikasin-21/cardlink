package com.cardlink;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api")
public class CardController {
    private static final String CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
    private static final Set<String> SONGS = Set.of("birthday", "twinkle", "ode", "jingle", "none", "custom");
    private final SecureRandom random = new SecureRandom();
    private final CardRepository repo;
    private final ObjectMapper mapper;

    public CardController(CardRepository repo, ObjectMapper mapper) {
        this.repo = repo;
        this.mapper = mapper;
    }

    public record WishRequest(@NotBlank @Size(max = 500) String wish) {}
    public record SongRequest(@NotBlank String song, String customSongUrl) {}

    @PostMapping("/cards")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, String> create(@Valid @RequestBody CardRequest req) throws JsonProcessingException {
        List<String> photos = req.photos() == null ? List.of() : req.photos();
        if (photos.size() > 4 || photos.stream().anyMatch(p -> p == null || !p.startsWith("data:image/") || p.length() > 700_000)) {
            throw bad("Add up to 4 photos.");
        }
        Card c = new Card();
        c.setShortId(newShortId());
        c.setManageToken(UUID.randomUUID().toString().replace("-", ""));
        c.setOccasion(req.occasion());
        c.setTheme(req.theme());
        c.setRecipientName(req.recipientName().trim());
        c.setSenderName(req.senderName().trim());
        c.setMessage(req.message().trim());
        c.setCandles(req.candles() == null ? 5 : req.candles());
        applySong(c, req.song(), req.customSongUrl());
        c.setPhotos(mapper.writeValueAsString(photos));
        c.setUnlockAt(req.unlockAt());
        repo.save(c);
        return Map.of("shortId", c.getShortId(), "manageToken", c.getManageToken());
    }

    @GetMapping("/cards/{shortId}")
    public Object get(@PathVariable String shortId) {
        Card c = repo.findByShortId(shortId).orElseThrow(() -> notFound("Card not found."));
        if (c.getUnlockAt() != null && Instant.now().isBefore(c.getUnlockAt())) {
            Map<String, Object> locked = new LinkedHashMap<>();
            locked.put("locked", true);
            locked.put("unlockAt", c.getUnlockAt());
            locked.put("recipientName", c.getRecipientName());
            locked.put("senderName", c.getSenderName());
            locked.put("occasion", c.getOccasion());
            locked.put("theme", c.getTheme());
            return locked;
        }
        c.setViewCount(c.getViewCount() + 1);
        if (c.getOpenedAt() == null) c.setOpenedAt(Instant.now());
        return repo.save(c);
    }

    @PostMapping("/cards/{shortId}/wish")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void wish(@PathVariable String shortId, @Valid @RequestBody WishRequest req) {
        Card c = repo.findByShortId(shortId).orElseThrow(() -> notFound("Card not found."));
        c.setWish(req.wish().trim());
        c.setWishedAt(Instant.now());
        repo.save(c);
    }

    @GetMapping("/manage/{token}")
    public Map<String, Object> manage(@PathVariable String token) {
        Card c = repo.findByManageToken(token).orElseThrow(() -> notFound("This manage link doesn't exist."));
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("shortId", c.getShortId());
        m.put("recipientName", c.getRecipientName());
        m.put("senderName", c.getSenderName());
        m.put("occasion", c.getOccasion());
        m.put("song", c.getSong());
        m.put("customSongUrl", c.getCustomSongUrl());
        m.put("viewCount", c.getViewCount());
        m.put("openedAt", c.getOpenedAt());
        m.put("unlockAt", c.getUnlockAt());
        m.put("wish", c.getWish());
        m.put("wishedAt", c.getWishedAt());
        return m;
    }

    @PutMapping("/manage/{token}/song")
    public Map<String, Object> setSong(@PathVariable String token, @Valid @RequestBody SongRequest req) {
        Card c = repo.findByManageToken(token).orElseThrow(() -> notFound("This manage link doesn't exist."));
        applySong(c, req.song(), req.customSongUrl());
        repo.save(c);
        return manage(token);
    }

    private void applySong(Card c, String song, String url) {
        if (song == null) song = "birthday";
        if (!SONGS.contains(song)) throw bad("Pick a song from the list.");
        if ("custom".equals(song) && (url == null || !url.matches("^https?://.{3,490}$"))) {
            throw bad("Add a link to an MP3 file that starts with http or https.");
        }
        c.setSong(song);
        c.setCustomSongUrl("custom".equals(song) ? url : null);
    }

    private String newShortId() {
        String id;
        do {
            StringBuilder sb = new StringBuilder(6);
            for (int i = 0; i < 6; i++) sb.append(CHARS.charAt(random.nextInt(CHARS.length())));
            id = sb.toString();
        } while (repo.existsByShortId(id));
        return id;
    }

    private static ResponseStatusException bad(String msg) { return new ResponseStatusException(HttpStatus.BAD_REQUEST, msg); }
    private static ResponseStatusException notFound(String msg) { return new ResponseStatusException(HttpStatus.NOT_FOUND, msg); }
}
