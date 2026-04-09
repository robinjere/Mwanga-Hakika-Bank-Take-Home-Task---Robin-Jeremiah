package tz.mhbbank.wallet.config;

import io.github.bucket4j.BucketConfiguration;
import io.github.bucket4j.ConsumptionProbe;
import io.github.bucket4j.distributed.proxy.ProxyManager;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.lang.NonNull;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.servlet.HandlerInterceptor;

import java.io.IOException;
import java.time.Duration;
import java.util.function.Supplier;

@Slf4j
public class RateLimitInterceptor implements HandlerInterceptor {

    private final ProxyManager<String> proxyManager;
    private final int limitPerMin;

    public RateLimitInterceptor(ProxyManager<String> proxyManager, int limitPerMin) {
        this.proxyManager = proxyManager;
        this.limitPerMin = limitPerMin;
    }

    @Override
    public boolean preHandle(@NonNull HttpServletRequest request,
                             @NonNull HttpServletResponse response,
                             @NonNull Object handler) throws IOException {
        // Rate-limit only the transfer endpoint
        if (!"/api/v1/transfers".equals(request.getRequestURI())) return true;

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || auth.getName() == null) return true; // security filter will reject unauthenticated

        String userId = auth.getName();

        String redisKey = "rate_limit:" + userId;

        Supplier<BucketConfiguration> configSupplier = () -> BucketConfiguration.builder()
            .addLimit(io.github.bucket4j.Bandwidth.builder()
                .capacity(limitPerMin)
                .refillIntervally(limitPerMin, Duration.ofMinutes(1))
                .build())
            .build();

        ConsumptionProbe probe = proxyManager.builder()
            .build(redisKey, configSupplier)
            .tryConsumeAndReturnRemaining(1);

        if (probe.isConsumed()) return true;

        long waitSeconds = probe.getNanosToWaitForRefill() / 1_000_000_000L;
        response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
        response.setContentType("application/json");
        response.getWriter().write("{\"error\":\"RATE_LIMIT_EXCEEDED\","
            + "\"message\":\"Max " + limitPerMin + " transfers/min. Retry after " + waitSeconds + "s\"}");

        log.warn("Rate limit exceeded for userId={}", userId);
        return false;
    }
}
