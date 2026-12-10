package com.cardlink;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonRawValue;
import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.time.Instant;

@Entity
@Table(name = "cards")
public class Card {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(unique = true, nullable = false, length = 8)
    private String shortId;
    @Column(unique = true, length = 40)
    private String manageToken;
    private String occasion;
    private String theme;
    private String recipientName;
    private String senderName;
    @Column(length = 2000)
    private String message;
    private Integer candles = 5;
    private String song = "birthday";
    @Column(length = 500)
    private String customSongUrl;
    @JdbcTypeCode(SqlTypes.LONG32VARCHAR)
    private String photos = "[]";
    private Instant unlockAt;
    @Column(length = 500)
    private String wish;
    private Instant wishedAt;
    private Instant createdAt = Instant.now();
    private Instant openedAt;
    private int viewCount;

    @JsonIgnore public Long getId() { return id; }
    public String getShortId() { return shortId; }
    public void setShortId(String v) { shortId = v; }
    @JsonIgnore public String getManageToken() { return manageToken; }
    public void setManageToken(String v) { manageToken = v; }
    public String getOccasion() { return occasion; }
    public void setOccasion(String v) { occasion = v; }
    public String getTheme() { return theme; }
    public void setTheme(String v) { theme = v; }
    public String getRecipientName() { return recipientName; }
    public void setRecipientName(String v) { recipientName = v; }
    public String getSenderName() { return senderName; }
    public void setSenderName(String v) { senderName = v; }
    public String getMessage() { return message; }
    public void setMessage(String v) { message = v; }
    public Integer getCandles() { return candles; }
    public void setCandles(Integer v) { candles = v; }
    public String getSong() { return song; }
    public void setSong(String v) { song = v; }
    public String getCustomSongUrl() { return customSongUrl; }
    public void setCustomSongUrl(String v) { customSongUrl = v; }
    @JsonRawValue public String getPhotos() { return photos; }
    public void setPhotos(String v) { photos = v; }
    public Instant getUnlockAt() { return unlockAt; }
    public void setUnlockAt(Instant v) { unlockAt = v; }
    @JsonIgnore public String getWish() { return wish; }
    public void setWish(String v) { wish = v; }
    @JsonIgnore public Instant getWishedAt() { return wishedAt; }
    public void setWishedAt(Instant v) { wishedAt = v; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getOpenedAt() { return openedAt; }
    public void setOpenedAt(Instant v) { openedAt = v; }
    public int getViewCount() { return viewCount; }
    public void setViewCount(int v) { viewCount = v; }
}
