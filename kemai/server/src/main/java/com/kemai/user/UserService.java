package com.kemai.user;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.kemai.user.mapper.UserMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.OffsetDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserMapper userMapper;

    public User findByLoginName(String loginName) {
        if (loginName == null) return null;
        return userMapper.selectOne(new LambdaQueryWrapper<User>()
                .apply("lower(login_name) = lower({0})", loginName.trim())
                .last("limit 1"));
    }

    public User findByDisplayName(String displayName) {
        if (displayName == null) return null;
        return userMapper.selectOne(new LambdaQueryWrapper<User>()
                .apply("lower(display_name) = lower({0})", displayName.trim())
                .last("limit 1"));
    }

    public User findById(Long id) {
        return userMapper.selectById(id);
    }

    public long count() {
        return userMapper.selectCount(null);
    }

    public void save(User user) {
        userMapper.insert(user);
    }

    public void update(User user) {
        userMapper.updateById(user);
    }

    public void updateStatus(Long id, String status, java.time.OffsetDateTime archivedAt) {
        userMapper.update(null, new LambdaUpdateWrapper<User>()
                .eq(User::getId, id)
                .set(User::getStatus, status)
                .set(User::getArchivedAt, archivedAt));
    }

    public void updatePassword(Long id, String passwordHash) {
        userMapper.update(null, new LambdaUpdateWrapper<User>()
                .eq(User::getId, id)
                .set(User::getPasswordHash, passwordHash));
    }

    public void touchLastLogin(Long userId) {
        User user = new User();
        user.setId(userId);
        user.setLastLoginAt(OffsetDateTime.now());
        userMapper.updateById(user);
    }

    public void activate(Long userId) {
        User user = new User();
        user.setId(userId);
        user.setStatus("ACTIVE");
        userMapper.updateById(user);
    }

    public List<String> rolesOf(Long userId) {
        User user = findById(userId);
        return user == null ? List.of() : List.of(user.getRole());
    }
}