package tz.mhbbank.wallet.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import tz.mhbbank.wallet.dto.request.LoginRequest;
import tz.mhbbank.wallet.dto.request.RegisterRequest;
import tz.mhbbank.wallet.dto.response.TokenResponse;
import tz.mhbbank.wallet.dto.response.UserResponse;
import tz.mhbbank.wallet.service.AuthService;
import tz.mhbbank.wallet.service.UserService;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication")
public class AuthController {

    private final UserService userService;
    private final AuthService authService;

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Register a new user. Wallet auto-created.")
    public UserResponse register(@Valid @RequestBody RegisterRequest req) {
        return userService.register(req);
    }

    @PostMapping("/login")
    @Operation(summary = "Authenticate and receive JWT tokens")
    public TokenResponse login(@Valid @RequestBody LoginRequest req) {
        return authService.login(req);
    }

    @PostMapping("/refresh")
    @Operation(summary = "Exchange refresh token for new access token")
    public TokenResponse refresh(@RequestHeader("X-Refresh-Token") String refreshToken) {
        return authService.refresh(refreshToken);
    }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Blacklist access token in Redis")
    public void logout(@RequestHeader("Authorization") String bearerToken) {
        authService.logout(bearerToken.substring(7));
    }
}
