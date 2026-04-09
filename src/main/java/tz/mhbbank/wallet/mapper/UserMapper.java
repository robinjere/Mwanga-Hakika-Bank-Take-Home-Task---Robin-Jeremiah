package tz.mhbbank.wallet.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;
import tz.mhbbank.wallet.domain.User;
import tz.mhbbank.wallet.dto.response.UserResponse;

@Mapper
public interface UserMapper {

    UserMapper INSTANCE = Mappers.getMapper(UserMapper.class);

    @Mapping(source = "active", target = "active")
    @Mapping(source = "role", target = "role")
    UserResponse toResponse(User user);
}
