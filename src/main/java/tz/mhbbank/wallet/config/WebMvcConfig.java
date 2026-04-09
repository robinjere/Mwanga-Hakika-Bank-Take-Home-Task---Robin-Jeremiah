package tz.mhbbank.wallet.config;

import io.github.bucket4j.distributed.proxy.ProxyManager;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.lang.NonNull;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebMvcConfig implements WebMvcConfigurer {

    private final ProxyManager<String> bucketProxyManager;
    private final int rateLimitPerMin;

    public WebMvcConfig(ProxyManager<String> bucketProxyManager,
                        @Value("${app.wallet.rate-limit-per-minute}") int rateLimitPerMin) {
        this.bucketProxyManager = bucketProxyManager;
        this.rateLimitPerMin = rateLimitPerMin;
    }

    @Override
    public void addInterceptors(@NonNull InterceptorRegistry registry) {
        registry.addInterceptor(
            new RateLimitInterceptor(bucketProxyManager, rateLimitPerMin)
        ).addPathPatterns("/api/v1/transfers");
    }
}
