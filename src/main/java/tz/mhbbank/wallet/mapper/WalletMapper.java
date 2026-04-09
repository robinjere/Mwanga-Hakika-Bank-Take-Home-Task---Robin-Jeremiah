package tz.mhbbank.wallet.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;
import tz.mhbbank.wallet.domain.Wallet;
import tz.mhbbank.wallet.dto.response.WalletResponse;

@Mapper
public interface WalletMapper {

    WalletMapper INSTANCE = Mappers.getMapper(WalletMapper.class);

    @Mapping(source = "user.id", target = "userId")
    WalletResponse toResponse(Wallet wallet);
}
