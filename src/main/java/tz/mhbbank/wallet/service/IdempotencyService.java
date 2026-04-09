package tz.mhbbank.wallet.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.function.Supplier;

@Service
@RequiredArgsConstructor
@Slf4j
public class IdempotencyService {

    private final StringRedisTemplate redis;
    private final ObjectMapper objectMapper;
    private static final Duration TTL = Duration.ofHours(24);

    /**
     * Executes {@code supplier} only if the idempotency key has not been seen before.
     * If already seen, deserializes and returns the cached result.
     */
    @SuppressWarnings("unchecked")
    public <T> T executeIfAbsent(String key, Supplier<T> supplier) {
        String redisKey = "idempotency:" + key;
        String cached = redis.opsForValue().get(redisKey);

        if (cached != null) {
            log.debug("Idempotency hit: key={}", redisKey);
            try {
                return (T) objectMapper.readValue(cached, Object.class);
            } catch (JsonProcessingException e) {
                log.warn("Failed to deserialize cached idempotency response for key={}", redisKey);
                // Fall through and re-execute rather than failing on deserialization
            }
        }

        T result = supplier.get();

        try {
            redis.opsForValue().set(redisKey, objectMapper.writeValueAsString(result), TTL);
        } catch (JsonProcessingException e) {
            log.warn("Could not cache idempotency result for key={}", redisKey);
        }

        return result;
    }
}
