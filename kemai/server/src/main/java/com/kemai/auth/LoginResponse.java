package com.kemai.auth;

import java.util.Map;

public record LoginResponse(UserSummary user) {
    public record UserSummary(Long id, String loginName, String displayName, String role) {
        public static UserSummary from(com.kemai.user.User u) {
            return new UserSummary(u.getId(), u.getLoginName(), u.getDisplayName(), u.getRole());
        }
    }
}