package tz.mhbbank.wallet.service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tz.mhbbank.wallet.domain.User;
import tz.mhbbank.wallet.dto.request.LoginRequest;
import tz.mhbbank.wallet.dto.response.TokenResponse;
import tz.mhbbank.wallet.exception.UnauthorizedException;
import tz.mhbbank.wallet.repository.UserRepository;
import tz.mhbbank.wallet.security.JwtUtil;

import java.time.Duration;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UserRepository userRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final RedisTemplate<String, String> redisTemplate;

    public TokenResponse login(LoginRequest req) {
        User user = userRepo.findByEmail(req.email().toLowerCase())
            .orElseThrow(() -> new UnauthorizedException("Invalid credentials"));

        if (!user.isActive()) {
            throw new UnauthorizedException("Account is disabled");
        }

        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new UnauthorizedException("Invalid credentials");
        }

        log.info("User logged in: userId={}", user.getId());
        return TokenResponse.builder()
            .accessToken(jwtUtil.generateAccessToken(user))
            .refreshToken(jwtUtil.generateRefreshToken(user))
            .tokenType("Bearer")
            .expiresIn(jwtUtil.getAccessExpirySeconds())
            .build();
    }

    public TokenResponse refresh(String refreshToken) {
        try {
            Claims claims = jwtUtil.validateAndParse(refreshToken);
            String tokenType = claims.get("type", String.class);
            if (!"refresh".equals(tokenType)) {
                throw new UnauthorizedException("Not a refresh token");
            }

            User user = userRepo.findById(UUID.fromString(claims.getSubject()))
                .orElseThrow(() -> new UnauthorizedException("User not found"));

            if (!user.isActive()) {
                throw new UnauthorizedException("Account is disabled");
            }

            return TokenResponse.builder()
                .accessToken(jwtUtil.generateAccessToken(user))
                .refreshToken(jwtUtil.generateRefreshToken(user))
                .tokenType("Bearer")
                .expiresIn(jwtUtil.getAccessExpirySeconds())
                .build();
        } catch (JwtException e) {
            throw new UnauthorizedException("Invalid or expired refresh token");
        }
    }

    public void logout(String accessToken) {
        try {
            Claims claims = jwtUtil.validateAndParse(accessToken);
            long expiryMillis = claims.getExpiration().getTime() - System.currentTimeMillis();
            if (expiryMillis > 0) {
                redisTemplate.opsForValue().set(
                    "blacklist:" + accessToken,
                    "1",
                    Duration.ofMillis(expiryMillis)
                );
                log.info("Token blacklisted for userId={}", claims.getSubject());
            }
        } catch (JwtException e) {
            // Token already invalid — no need to blacklist
            log.debug("Logout: token already invalid, skipping blacklist");
        }
    }
}
