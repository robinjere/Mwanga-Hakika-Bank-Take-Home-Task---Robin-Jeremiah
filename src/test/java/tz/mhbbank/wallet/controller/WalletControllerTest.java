package tz.mhbbank.wallet.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import io.github.bucket4j.distributed.proxy.ProxyManager;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import tz.mhbbank.wallet.dto.request.TopUpRequest;
import tz.mhbbank.wallet.dto.response.TransactionResponse;
import tz.mhbbank.wallet.dto.response.WalletResponse;
import tz.mhbbank.wallet.security.JwtUtil;
import tz.mhbbank.wallet.security.SecurityConfig;
import tz.mhbbank.wallet.service.WalletService;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(WalletController.class)
@Import(SecurityConfig.class)
class WalletControllerTest {

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper mapper;

    @MockBean WalletService walletService;
    @MockBean JwtUtil jwtUtil;
    @MockBean RedisTemplate<String, String> redisTemplate;
    @SuppressWarnings("rawtypes")
    @MockBean ProxyManager bucketProxyManager;

    private static final UUID USER_ID = UUID.randomUUID();
    private static final UUID WALLET_ID = UUID.randomUUID();

    @Test
    void getMyWallet_withoutAuth_returns401() throws Exception {
        mvc.perform(get("/api/v1/wallets/me"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void getMyWallet_withUserRole_returns200() throws Exception {
        WalletResponse wallet = new WalletResponse(
                WALLET_ID, USER_ID, new BigDecimal("50000"), "TZS",
                Instant.now(), Instant.now());
        when(walletService.getWalletByUserId(USER_ID)).thenReturn(wallet);

        mvc.perform(get("/api/v1/wallets/me")
                        .with(user(USER_ID.toString()).roles("USER")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.balance").value(50000))
                .andExpect(jsonPath("$.currency").value("TZS"));
    }

    @Test
    void topUp_withUserRole_returns403() throws Exception {
        String body = mapper.writeValueAsString(new TopUpRequest(new BigDecimal("10000")));

        mvc.perform(post("/api/v1/wallets/" + WALLET_ID + "/top-up")
                        .with(user(USER_ID.toString()).roles("USER"))
                        .header("Idempotency-Key", UUID.randomUUID().toString())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isForbidden());
    }

    @Test
    void topUp_withAdminRole_returns201() throws Exception {
        TransactionResponse txnRes = new TransactionResponse(
                "AB12CD34EF", WALLET_ID, "CREDIT", new BigDecimal("10000"),
                BigDecimal.ZERO, new BigDecimal("10000"),
                null, "idem-123", "COMPLETED", "Admin top-up", Instant.now());
        when(walletService.topUp(eq(WALLET_ID), any(TopUpRequest.class), any()))
                .thenReturn(txnRes);

        String body = mapper.writeValueAsString(new TopUpRequest(new BigDecimal("10000")));

        mvc.perform(post("/api/v1/wallets/" + WALLET_ID + "/top-up")
                        .with(user(USER_ID.toString()).roles("ADMIN"))
                        .header("Idempotency-Key", "idem-123")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value("AB12CD34EF"))
                .andExpect(jsonPath("$.status").value("COMPLETED"));
    }

    @Test
    void listWallets_withUserRole_returns403() throws Exception {
        mvc.perform(get("/api/v1/wallets")
                        .with(user(USER_ID.toString()).roles("USER")))
                .andExpect(status().isForbidden());
    }
}
