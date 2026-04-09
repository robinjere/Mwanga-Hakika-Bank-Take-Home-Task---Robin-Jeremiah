package tz.mhbbank.wallet.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;
import tz.mhbbank.wallet.domain.Transaction;
import tz.mhbbank.wallet.dto.response.TransactionResponse;

@Mapper
public interface TransactionMapper {

    TransactionMapper INSTANCE = Mappers.getMapper(TransactionMapper.class);

    @Mapping(source = "wallet.id", target = "walletId")
    @Mapping(source = "type", target = "type")
    @Mapping(source = "status", target = "status")
    TransactionResponse toResponse(Transaction transaction);
}
