package com.kemai.admin.dto;

import java.time.OffsetDateTime;
import java.util.List;

public record BatchRenewUsersRequest(List<Long> userIds, OffsetDateTime expireAt) {
}
