package tz.mhbbank.wallet.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tz.mhbbank.wallet.domain.User;
import tz.mhbbank.wallet.domain.Wallet;
import tz.mhbbank.wallet.dto.request.RegisterRequest;
import tz.mhbbank.wallet.dto.response.UserResponse;
import tz.mhbbank.wallet.exception.ConflictException;
import tz.mhbbank.wallet.mapper.UserMapper;
import tz.mhbbank.wallet.repository.UserRepository;
import tz.mhbbank.wallet.repository.WalletRepository;

import java.math.BigDecimal;

@Service
@Transactional
@RequiredArgsConstructor
@Slf4j
public class UserService {

    private final UserRepository userRepo;
    private final WalletRepository walletRepo;
    private final PasswordEncoder encoder;

    public UserResponse register(RegisterRequest req) {
        if (userRepo.existsByEmail(req.email())) {
            throw new ConflictException("Email already registered");
        }
        if (userRepo.existsByPhone(req.phone())) {
            throw new ConflictException("Phone number already registered");
        }

        User user = User.builder()
            .fullName(req.fullName())
            .email(req.email().toLowerCase())
            .phone(req.phone())
            .passwordHash(encoder.encode(req.password()))
            .role(User.Role.USER)
            .build();
        user = userRepo.save(user);

        // Wallet created atomically within the same transaction
        Wallet wallet = Wallet.builder()
            .user(user)
            .balance(BigDecimal.ZERO)
            .currency("TZS")
            .build();
        walletRepo.save(wallet);

        log.info("User registered: userId={} walletId={}", user.getId(), wallet.getId());
        return UserMapper.INSTANCE.toResponse(user);
    }
}
