package com.kemai.config;

import cn.hutool.crypto.digest.BCrypt;
import com.kemai.user.User;
import com.kemai.user.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.time.OffsetDateTime;

@Slf4j
@Component
@Order(1)
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserService userService;

    @Value("${app.seed-admin:true}")
    private boolean seedAdmin;

    @Value("${app.initial-admin-password:Admin@123456}")
    private String initialPassword;

    @Override
    public void run(String... args) {
        if (!seedAdmin || userService.count() > 0) {
            return;
        }
        User admin = new User();
        admin.setLoginName("admin");
        admin.setDisplayName("系统管理员");
        admin.setPasswordHash(BCrypt.hashpw(initialPassword, BCrypt.gensalt()));
        admin.setRole("ADMIN");
        admin.setStatus("ACTIVE");
        admin.setCreatedAt(OffsetDateTime.now());
        admin.setUpdatedAt(OffsetDateTime.now());
        admin.setVersion(0);
        userService.save(admin);
        log.warn("Initial admin created: loginName=admin. Change the initial password after first login.");
    }
}