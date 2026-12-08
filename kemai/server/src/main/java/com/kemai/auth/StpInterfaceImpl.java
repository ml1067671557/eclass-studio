package com.kemai.auth;

import cn.dev33.satoken.stp.StpInterface;
import com.kemai.user.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
public class StpInterfaceImpl implements StpInterface {

    private final UserService userService;

    @Override
    public List<String> getPermissionList(Object loginId, String loginType) {
        return List.of();
    }

    @Override
    public List<String> getRoleList(Object loginId, String loginType) {
        return userService.rolesOf(Long.valueOf(String.valueOf(loginId)));
    }
}