package tz.mhbbank.wallet.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ValueOperations;

import java.time.Duration;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class IdempotencyServiceTest {

    @Mock StringRedisTemplate redis;
    @Mock ValueOperations<String, String> valueOps;
    @Mock ObjectMapper objectMapper;
    @InjectMocks IdempotencyService service;

    @BeforeEach
    void setup() {
        lenient().when(redis.opsForValue()).thenReturn(valueOps);
    }

    @Test
    void executeIfAbsent_cacheMiss_callsSupplierAndCaches() throws JsonProcessingException {
        when(valueOps.get("idempotency:test-key")).thenReturn(null);
        when(objectMapper.writeValueAsString(any())).thenReturn("{\"result\":\"ok\"}");

        Map<String, String> result = service.executeIfAbsent("test-key", () -> Map.of("result", "ok"));

        assertThat(result).containsEntry("result", "ok");
        verify(valueOps).set(eq("idempotency:test-key"), eq("{\"result\":\"ok\"}"), any(Duration.class));
    }

    @Test
    void executeIfAbsent_cacheHit_returnsCachedResult() throws JsonProcessingException {
        String cachedJson = "{\"result\":\"cached\"}";
        when(valueOps.get("idempotency:test-key")).thenReturn(cachedJson);
        when(objectMapper.readValue(cachedJson, Object.class))
                .thenReturn(Map.of("result", "cached"));

        var supplier = mock(java.util.function.Supplier.class);
        Object result = service.executeIfAbsent("test-key", supplier);

        assertThat(result).isEqualTo(Map.of("result", "cached"));
        verify(supplier, never()).get();  // Supplier should NOT be called
    }

    @Test
    void executeIfAbsent_cacheHitButDeserializationFails_callsSupplier() throws JsonProcessingException {
        when(valueOps.get("idempotency:test-key")).thenReturn("bad-json");
        when(objectMapper.readValue("bad-json", Object.class))
                .thenThrow(new JsonProcessingException("parse error") {});

        when(objectMapper.writeValueAsString(any())).thenReturn("{\"fresh\":true}");

        Map<String, Object> result = service.executeIfAbsent("test-key", () -> Map.of("fresh", true));

        assertThat(result).containsEntry("fresh", true);
    }

    @Test
    void executeIfAbsent_serializationFails_stillReturnsResult() throws JsonProcessingException {
        when(valueOps.get("idempotency:test-key")).thenReturn(null);
        when(objectMapper.writeValueAsString(any()))
                .thenThrow(new JsonProcessingException("serialize error") {});

        String result = service.executeIfAbsent("test-key", () -> "my-result");

        assertThat(result).isEqualTo("my-result");
        // Result is returned even though caching failed
    }
}
