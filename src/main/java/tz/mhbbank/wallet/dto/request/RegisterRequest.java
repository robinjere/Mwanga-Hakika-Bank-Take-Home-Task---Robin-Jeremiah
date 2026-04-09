package tz.mhbbank.wallet.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
    @NotBlank @Size(max = 120) String fullName,
    @NotBlank @Email @Size(max = 200) String email,
    @NotBlank @Pattern(regexp = "^\\+?[0-9]{9,20}$") String phone,
    @NotBlank @Size(min = 8, max = 100) String password
) {}
