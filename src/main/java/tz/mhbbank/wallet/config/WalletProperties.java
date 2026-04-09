package tz.mhbbank.wallet.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
@ConfigurationProperties(prefix = "app.wallet")
@Data
public class WalletProperties {

    private BigDecimal transferMinAmount = new BigDecimal("1000");
    private BigDecimal transferMaxAmount = new BigDecimal("5000000");
    private BigDecimal transferDailyLimit = new BigDecimal("10000000");
    private BigDecimal topupMaxAmount = new BigDecimal("50000000");
    private int rateLimitPerMinute = 10;
}
