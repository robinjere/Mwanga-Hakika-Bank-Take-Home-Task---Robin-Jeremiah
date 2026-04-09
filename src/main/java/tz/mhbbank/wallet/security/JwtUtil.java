package tz.mhbbank.wallet.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import tz.mhbbank.wallet.domain.User;

import javax.crypto.SecretKey;
import java.util.Date;
import java.time.Instant;

@Component
public class JwtUtil {

    @Value("${app.security.jwt-secret}")
    private String secret;

    @Value("${app.security.access-token-expiry-minutes}")
    private int accessMinutes;

    @Value("${app.security.refresh-token-expiry-days}")
    private int refreshDays;

    private SecretKey key() {
        return Keys.hmacShaKeyFor(Decoders.BASE64.decode(secret));
    }

    public String generateAccessToken(User user) {
        return Jwts.builder()
            .subject(user.getId().toString())
            .claim("role", user.getRole().name())
            .claim("email", user.getEmail())
            .issuedAt(new Date())
            .expiration(Date.from(Instant.now().plusSeconds(accessMinutes * 60L)))
            .signWith(key())
            .compact();
    }

    public String generateRefreshToken(User user) {
        return Jwts.builder()
            .subject(user.getId().toString())
            .claim("type", "refresh")
            .issuedAt(new Date())
            .expiration(Date.from(Instant.now().plusSeconds(refreshDays * 86400L)))
            .signWith(key())
            .compact();
    }

    public Claims validateAndParse(String token) {
        return Jwts.parser()
            .verifyWith(key())
            .build()
            .parseSignedClaims(token)
            .getPayload();
    }

    public String extractUserId(String token) {
        return validateAndParse(token).getSubject();
    }

    public long getAccessExpirySeconds() {
        return accessMinutes * 60L;
    }
}
