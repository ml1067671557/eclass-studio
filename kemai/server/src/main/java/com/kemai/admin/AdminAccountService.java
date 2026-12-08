package com.kemai.admin;

import cn.dev33.satoken.stp.StpUtil;
import cn.hutool.crypto.digest.BCrypt;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.kemai.admin.dto.BatchCreateUsersRequest;
import com.kemai.admin.dto.BatchCredentialView;
import com.kemai.admin.dto.BatchRenewUsersRequest;
import com.kemai.admin.dto.BindingRequest;
import com.kemai.admin.dto.BindingView;
import com.kemai.admin.dto.ClassView;
import com.kemai.admin.dto.CreateUserRequest;
import com.kemai.admin.dto.PageResponse;
import com.kemai.admin.dto.UserView;
import com.kemai.audit.AuditService;
import com.kemai.common.BusinessException;
import com.kemai.family.ParentProfile;
import com.kemai.family.ParentStudentBinding;
import com.kemai.family.StudentProfile;
import com.kemai.family.mapper.ParentProfileMapper;
import com.kemai.family.mapper.ParentStudentBindingMapper;
import com.kemai.family.mapper.StudentProfileMapper;
import com.kemai.school.SchoolClass;
import com.kemai.school.mapper.SchoolClassMapper;
import com.kemai.user.User;
import com.kemai.user.UserService;
import com.kemai.user.mapper.UserMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AdminAccountService {

    private final UserMapper userMapper;
    private final UserService userService;
    private final SchoolClassMapper classMapper;
    private final StudentProfileMapper studentProfileMapper;
    private final ParentProfileMapper parentProfileMapper;
    private final ParentStudentBindingMapper bindingMapper;
    private final AuditService auditService;
    private final JdbcTemplate jdbcTemplate;

    public PageResponse<UserView> listUsers(String role, String status, String q, long page, long pageSize) {
        long safePage = Math.max(page, 1);
        long safeSize = Math.min(Math.max(pageSize, 1), 100);
        LambdaQueryWrapper<User> wrapper = new LambdaQueryWrapper<User>()
                .eq(isNotBlank(role), User::getRole, role == null ? null : role.trim().toUpperCase())
                .eq(isNotBlank(status), User::getStatus, status == null ? null : status.trim().toUpperCase())
                .orderByDesc(User::getCreatedAt);
        if (isNotBlank(q)) {
            String keyword = q.trim();
            wrapper.and(w -> w.like(User::getLoginName, keyword)
                    .or().like(User::getDisplayName, keyword)
                    .or().like(User::getPhone, keyword));
        }
        Page<User> result = userMapper.selectPage(new Page<>(safePage, safeSize), wrapper);
        List<UserView> views = result.getRecords().stream().map(this::toView).toList();
        return new PageResponse<>(views, result.getTotal(), safePage, safeSize);
    }

    @Transactional
    public UserView createUser(CreateUserRequest request) {
        String role = request.role().trim().toUpperCase();
        String loginName = request.loginName().trim();
        String displayName = request.displayName().trim();

        if (userService.findByLoginName(loginName) != null) {
            throw new BusinessException("LOGIN_NAME_CONFLICT", "登录账号已被使用", HttpStatus.CONFLICT);
        }
        if (!isPhone(loginName) && userService.findByDisplayName(loginName) != null) {
            throw new BusinessException("LOGIN_NAME_CONFLICT", "登录账号与已有姓名冲突", HttpStatus.CONFLICT);
        }

        Long classId = null;
        if ("STUDENT".equals(role)) {
            if (request.classId() == null) {
                throw new BusinessException("CLASS_REQUIRED", "学生账号必须选择班级", HttpStatus.BAD_REQUEST);
            }
            SchoolClass schoolClass = classMapper.selectById(request.classId());
            if (schoolClass == null) {
                throw new BusinessException("CLASS_NOT_FOUND", "班级不存在", HttpStatus.NOT_FOUND);
            }
            classId = schoolClass.getId();
        }

        User user = new User();
        user.setLoginName(loginName);
        user.setDisplayName(displayName);
        user.setPasswordHash(BCrypt.hashpw(request.password(), BCrypt.gensalt()));
        user.setRole(role);
        user.setStatus("PENDING");
        user.setExpireAt(request.expireAt() == null ? OffsetDateTime.now().plusDays(365) : request.expireAt());
        user.setMaxDevices(request.maxDevices() == null ? 1 : request.maxDevices());
        user.setCreatedAt(OffsetDateTime.now());
        user.setUpdatedAt(OffsetDateTime.now());
        user.setVersion(0);
        userService.save(user);

        if ("STUDENT".equals(role)) {
            StudentProfile profile = new StudentProfile();
            profile.setUserId(user.getId());
            profile.setClassId(classId);
            profile.setCreatedAt(OffsetDateTime.now());
            profile.setUpdatedAt(OffsetDateTime.now());
            studentProfileMapper.insert(profile);
        } else {
            ParentProfile profile = new ParentProfile();
            profile.setUserId(user.getId());
            profile.setNotificationWeekly(true);
            profile.setNotificationChannel("WECHAT");
            profile.setCreatedAt(OffsetDateTime.now());
            profile.setUpdatedAt(OffsetDateTime.now());
            parentProfileMapper.insert(profile);
        }

        auditService.record("CREATE_USER", "USER", user.getId(), null,
                Map.of("loginName", loginName, "displayName", displayName, "role", role), null);
        return toView(user);
    }

    public UserView getUser(Long id) {
        return toView(requireUser(id));
    }

    @Transactional
    public List<BatchCredentialView> batchCreate(BatchCreateUsersRequest request) {
        String role = request.role() == null ? "STUDENT" : request.role().trim().toUpperCase();
        if (!role.equals("STUDENT") && !role.equals("PARENT")) {
            throw new BusinessException("INVALID_ROLE", "角色只能是 STUDENT 或 PARENT", HttpStatus.BAD_REQUEST);
        }
        int count = request.count() == null ? 10 : Math.max(1, Math.min(50, request.count()));
        String prefix = request.prefix() == null || request.prefix().isBlank() ? role.toLowerCase() : request.prefix().trim();
        OffsetDateTime expireAt = request.expireAt() == null ? OffsetDateTime.now().plusDays(365) : request.expireAt();
        List<BatchCredentialView> result = new ArrayList<>();
        for (int i = 1; i <= count; i++) {
            String candidate = prefix + String.format("%03d", i);
            int suffix = 1;
            while (userService.findByLoginName(candidate) != null) {
                candidate = prefix + String.format("%03d", i) + "-" + suffix++;
            }
            String password = request.password() == null || request.password().isBlank() ? randomPassword() : request.password();
            String displayName = (role.equals("STUDENT") ? "学生" : "家长") + " " + i;
            UserView created = createUser(new CreateUserRequest(role, displayName, candidate, password,
                    request.classId(), expireAt, 1));
            result.add(new BatchCredentialView(created.id(), created.displayName(), created.loginName(), password, expireAt));
        }
        auditService.record("BATCH_CREATE_USER", "USER", null, null,
                Map.of("role", role, "count", count, "prefix", prefix), null);
        return result;
    }

    @Transactional
    public int batchRenew(BatchRenewUsersRequest request) {
        if (request.userIds() == null || request.userIds().isEmpty()) {
            throw new BusinessException("USER_REQUIRED", "请选择要续期的账号", HttpStatus.BAD_REQUEST);
        }
        if (request.expireAt() == null) {
            throw new BusinessException("EXPIRE_REQUIRED", "请选择到期日期", HttpStatus.BAD_REQUEST);
        }
        List<Long> ids = request.userIds().stream().distinct().limit(200).toList();
        String placeholders = String.join(",", java.util.Collections.nCopies(ids.size(), "?"));
        List<Object> args = new ArrayList<>();
        args.add(request.expireAt());
        args.addAll(ids);
        jdbcTemplate.update("update users set expire_at = ?, updated_at = now() where id in (" + placeholders + ")",
                args.toArray());
        auditService.record("BATCH_RENEW_USER", "USER", null, null,
                Map.of("count", ids.size(), "expireAt", request.expireAt().toString()), null);
        return ids.size();
    }

    private String randomPassword() {
        String chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
        SecureRandom random = new SecureRandom();
        StringBuilder value = new StringBuilder("Kemai@");
        for (int i = 0; i < 8; i++) value.append(chars.charAt(random.nextInt(chars.length())));
        return value.toString();
    }

    @Transactional
    public UserView disableUser(Long id) {
        User user = requireUser(id);
        if (id.equals(StpUtil.getLoginIdAsLong())) {
            throw new BusinessException("SELF_DISABLE", "不能停用当前登录账号", HttpStatus.BAD_REQUEST);
        }
        if ("ARCHIVED".equals(user.getStatus())) {
            throw new BusinessException("ACCOUNT_ARCHIVED", "已归档账号不能停用", HttpStatus.CONFLICT);
        }
        String before = user.getStatus();
        userService.updateStatus(id, "DISABLED", null);
        kickout(id);
        auditService.record("DISABLE_USER", "USER", id, Map.of("status", before), Map.of("status", "DISABLED"), null);
        return toView(userService.findById(id));
    }

    @Transactional
    public UserView enableUser(Long id) {
        User user = requireUser(id);
        if ("ARCHIVED".equals(user.getStatus())) {
            throw new BusinessException("ACCOUNT_ARCHIVED", "请先恢复归档账号", HttpStatus.CONFLICT);
        }
        String before = user.getStatus();
        userService.updateStatus(id, "ACTIVE", null);
        auditService.record("ENABLE_USER", "USER", id, Map.of("status", before), Map.of("status", "ACTIVE"), null);
        return toView(userService.findById(id));
    }

    @Transactional
    public UserView archiveUser(Long id) {
        User user = requireUser(id);
        if (!"STUDENT".equals(user.getRole())) {
            throw new BusinessException("NOT_STUDENT", "只有学生账号可以归档", HttpStatus.BAD_REQUEST);
        }
        if ("ARCHIVED".equals(user.getStatus())) {
            return toView(user);
        }
        String before = user.getStatus();
        userService.updateStatus(id, "ARCHIVED", OffsetDateTime.now());
        kickout(id);
        auditService.record("ARCHIVE_STUDENT", "USER", id, Map.of("status", before), Map.of("status", "ARCHIVED"), null);
        return toView(userService.findById(id));
    }

    @Transactional
    public UserView unarchiveUser(Long id) {
        User user = requireUser(id);
        if (!"STUDENT".equals(user.getRole())) {
            throw new BusinessException("NOT_STUDENT", "只有学生账号可以恢复归档", HttpStatus.BAD_REQUEST);
        }
        if (!"ARCHIVED".equals(user.getStatus())) {
            throw new BusinessException("ACCOUNT_NOT_ARCHIVED", "账号当前不是归档状态", HttpStatus.CONFLICT);
        }
        userService.updateStatus(id, "ACTIVE", null);
        auditService.record("UNARCHIVE_STUDENT", "USER", id, Map.of("status", user.getStatus()), Map.of("status", "ACTIVE"), null);
        return toView(userService.findById(id));
    }

    @Transactional
    public UserView updateSettings(Long id, com.kemai.admin.dto.UserSettingsRequest request) {
        User user = requireUser(id);
        user.setExpireAt(request.expireAt());
        user.setMaxDevices(request.maxDevices() == null ? 1 : Math.max(1, Math.min(20, request.maxDevices())));
        user.setUpdatedAt(OffsetDateTime.now());
        userMapper.updateById(user);
        return toView(user);
    }

    @Transactional
    public void resetPassword(Long id, String newPassword) {
        User user = requireUser(id);
        userService.updatePassword(id, BCrypt.hashpw(newPassword, BCrypt.gensalt()));
        kickout(id);
        auditService.record("RESET_PASSWORD", "USER", id, null, null, null);
    }

    public List<BindingView> listBindings() {
        return bindingMapper.selectList(new LambdaQueryWrapper<ParentStudentBinding>()
                        .isNull(ParentStudentBinding::getUnboundAt)
                        .orderByDesc(ParentStudentBinding::getBoundAt))
                .stream().map(this::toBindingView).toList();
    }

    @Transactional
    public BindingView createBinding(BindingRequest request) {
        User parent = requireUser(request.parentId());
        User student = requireUser(request.studentId());
        if (!"PARENT".equals(parent.getRole())) {
            throw new BusinessException("NOT_PARENT", "绑定的家长账号角色不正确", HttpStatus.BAD_REQUEST);
        }
        if (!"STUDENT".equals(student.getRole())) {
            throw new BusinessException("NOT_STUDENT", "绑定的孩子账号角色不正确", HttpStatus.BAD_REQUEST);
        }
        if ("ARCHIVED".equals(student.getStatus())) {
            throw new BusinessException("ACCOUNT_ARCHIVED", "已归档学生不能新增绑定", HttpStatus.CONFLICT);
        }
        Long exists = bindingMapper.selectCount(new LambdaQueryWrapper<ParentStudentBinding>()
                .eq(ParentStudentBinding::getParentId, parent.getId())
                .eq(ParentStudentBinding::getStudentId, student.getId())
                .isNull(ParentStudentBinding::getUnboundAt));
        if (exists != null && exists > 0) {
            throw new BusinessException("BINDING_CONFLICT", "这条绑定关系已存在", HttpStatus.CONFLICT);
        }
        ParentStudentBinding binding = new ParentStudentBinding();
        binding.setParentId(parent.getId());
        binding.setStudentId(student.getId());
        binding.setRelation(request.relation().trim().toUpperCase());
        binding.setBoundBy(StpUtil.getLoginIdAsLong());
        binding.setBoundAt(OffsetDateTime.now());
        bindingMapper.insert(binding);
        auditService.record("CREATE_BINDING", "PARENT_STUDENT_BINDING", binding.getId(), null,
                Map.of("parentId", parent.getId(), "studentId", student.getId(), "relation", binding.getRelation()), null);
        return toBindingView(binding);
    }

    @Transactional
    public void unbind(Long id, String reason) {
        ParentStudentBinding binding = bindingMapper.selectById(id);
        if (binding == null) {
            throw new BusinessException("BINDING_NOT_FOUND", "绑定关系不存在", HttpStatus.NOT_FOUND);
        }
        if (binding.getUnboundAt() != null) {
            return;
        }
        binding.setUnboundAt(OffsetDateTime.now());
        binding.setUnboundBy(StpUtil.getLoginIdAsLong());
        binding.setUnboundReason(reason);
        bindingMapper.updateById(binding);
        auditService.record("UNBIND", "PARENT_STUDENT_BINDING", id,
                Map.of("parentId", binding.getParentId(), "studentId", binding.getStudentId()), null, reason);
    }

    public List<ClassView> listClasses() {
        return classMapper.selectList(new LambdaQueryWrapper<SchoolClass>()
                        .eq(SchoolClass::getStatus, "ACTIVE")
                        .orderByAsc(SchoolClass::getId))
                .stream()
                .map(c -> new ClassView(c.getId(), c.getName(), c.getGrade()))
                .toList();
    }

    private UserView toView(User user) {
        String className = null;
        List<String> related = new ArrayList<>();
        if ("STUDENT".equals(user.getRole())) {
            StudentProfile profile = studentProfileMapper.selectById(user.getId());
            if (profile != null && profile.getClassId() != null) {
                SchoolClass schoolClass = classMapper.selectById(profile.getClassId());
                className = schoolClass == null ? null : schoolClass.getName();
            }
            bindingMapper.selectList(new LambdaQueryWrapper<ParentStudentBinding>()
                            .eq(ParentStudentBinding::getStudentId, user.getId())
                            .isNull(ParentStudentBinding::getUnboundAt))
                    .forEach(b -> {
                        User parent = userService.findById(b.getParentId());
                        if (parent != null) related.add(parent.getDisplayName());
                    });
        } else if ("PARENT".equals(user.getRole())) {
            bindingMapper.selectList(new LambdaQueryWrapper<ParentStudentBinding>()
                            .eq(ParentStudentBinding::getParentId, user.getId())
                            .isNull(ParentStudentBinding::getUnboundAt))
                    .forEach(b -> {
                        User student = userService.findById(b.getStudentId());
                        if (student != null) related.add(student.getDisplayName());
                    });
        }
        Map<String, Object> study = jdbcTemplate.queryForMap("""
                select coalesce(sum(seconds) filter (where day = (now() at time zone 'Asia/Shanghai')::date), 0) as today,
                       coalesce(sum(seconds), 0) as total
                from study_time_daily where user_id = ?
                """, user.getId());
        int today = ((Number) study.get("today")).intValue() / 60;
        int total = ((Number) study.get("total")).intValue() / 60;
        return new UserView(user.getId(), user.getLoginName(), user.getDisplayName(), user.getRole(),
                user.getStatus(), className, related, user.getLastLoginAt(), user.getExpireAt(),
                user.getMaxDevices(), today, total, user.getCreatedAt());
    }

    private BindingView toBindingView(ParentStudentBinding binding) {
        User parent = userService.findById(binding.getParentId());
        User student = userService.findById(binding.getStudentId());
        return new BindingView(binding.getId(), binding.getParentId(), parent == null ? null : parent.getDisplayName(),
                binding.getStudentId(), student == null ? null : student.getDisplayName(), binding.getRelation(),
                binding.getBoundAt(), binding.getUnboundAt());
    }

    private User requireUser(Long id) {
        User user = userService.findById(id);
        if (user == null) {
            throw new BusinessException("USER_NOT_FOUND", "用户不存在", HttpStatus.NOT_FOUND);
        }
        return user;
    }

    private void kickout(Long userId) {
        try {
            StpUtil.logout(userId);
        } catch (Exception ignored) {
            // Account status still blocks future requests.
        }
    }

    private boolean isNotBlank(String value) {
        return value != null && !value.isBlank();
    }

    private boolean isPhone(String value) {
        return value != null && value.matches("^1[3-9]\\d{9}$");
    }
}