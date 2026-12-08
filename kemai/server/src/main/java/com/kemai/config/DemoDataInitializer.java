package com.kemai.config;

import cn.hutool.crypto.digest.BCrypt;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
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
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;

@Slf4j
@Component
@Order(2)
@RequiredArgsConstructor
public class DemoDataInitializer implements CommandLineRunner {

    private final UserService userService;
    private final SchoolClassMapper classMapper;
    private final StudentProfileMapper studentProfileMapper;
    private final ParentProfileMapper parentProfileMapper;
    private final ParentStudentBindingMapper bindingMapper;

    @Value("${app.seed-demo-data:true}")
    private boolean seedDemoData;

    @Override
    @Transactional
    public void run(String... args) {
        if (!seedDemoData) {
            log.info("Demo data seeding disabled");
            return;
        }
        User admin = userService.findByLoginName("admin");
        if (admin == null) {
            log.warn("Admin not found; skip demo data seeding");
            return;
        }

        SchoolClass grade7 = ensureClass("七年级（1）班", "七年级");
        SchoolClass grade5 = ensureClass("五年级（2）班", "五年级");
        SchoolClass grade8 = ensureClass("八年级（2）班", "八年级");

        User linJianxia = ensureUser("linjianxia", "林见夏", "STUDENT", "Student@123456");
        User linJianqiu = ensureUser("linjianqiu", "林见秋", "STUDENT", "Student@123456");
        User chenYinuo = ensureUser("chenyinuo", "陈一诺", "STUDENT", "Student@123456");
        User linMama = ensureUser("linmama", "林妈妈", "PARENT", "Parent@123456");
        User linBaba = ensureUser("linbaba", "林爸爸", "PARENT", "Parent@123456");
        User chenMama = ensureUser("chenmama", "陈妈妈", "PARENT", "Parent@123456");

        ensureStudentProfile(linJianxia, grade7);
        ensureStudentProfile(linJianqiu, grade5);
        ensureStudentProfile(chenYinuo, grade7);

        ensureParentProfile(linMama);
        ensureParentProfile(linBaba);
        ensureParentProfile(chenMama);

        ensureBinding(linMama, linJianxia, "MOTHER", admin.getId());
        ensureBinding(linBaba, linJianxia, "FATHER", admin.getId());
        ensureBinding(linMama, linJianqiu, "MOTHER", admin.getId());
        ensureBinding(chenMama, chenYinuo, "MOTHER", admin.getId());

        log.info("Demo data ready: admin + 3 students + 3 parents + 4 bindings + 3 classes");
    }

    private SchoolClass ensureClass(String name, String grade) {
        SchoolClass existing = classMapper.selectOne(new LambdaQueryWrapper<SchoolClass>()
                .eq(SchoolClass::getName, name)
                .last("limit 1"));
        if (existing != null) return existing;
        SchoolClass schoolClass = new SchoolClass();
        schoolClass.setName(name);
        schoolClass.setGrade(grade);
        schoolClass.setStatus("ACTIVE");
        schoolClass.setCreatedAt(OffsetDateTime.now());
        schoolClass.setUpdatedAt(OffsetDateTime.now());
        classMapper.insert(schoolClass);
        return schoolClass;
    }

    private User ensureUser(String loginName, String displayName, String role, String initialPassword) {
        User existing = userService.findByLoginName(loginName);
        if (existing != null) return existing;
        User user = new User();
        user.setLoginName(loginName);
        user.setDisplayName(displayName);
        user.setPasswordHash(BCrypt.hashpw(initialPassword, BCrypt.gensalt()));
        user.setRole(role);
        user.setStatus("ACTIVE");
        user.setCreatedAt(OffsetDateTime.now());
        user.setUpdatedAt(OffsetDateTime.now());
        user.setVersion(0);
        userService.save(user);
        return user;
    }

    private void ensureStudentProfile(User student, SchoolClass schoolClass) {
        if (studentProfileMapper.selectById(student.getId()) != null) return;
        StudentProfile profile = new StudentProfile();
        profile.setUserId(student.getId());
        profile.setClassId(schoolClass.getId());
        profile.setEnrollmentYear(2026);
        profile.setCreatedAt(OffsetDateTime.now());
        profile.setUpdatedAt(OffsetDateTime.now());
        studentProfileMapper.insert(profile);
    }

    private void ensureParentProfile(User parent) {
        if (parentProfileMapper.selectById(parent.getId()) != null) return;
        ParentProfile profile = new ParentProfile();
        profile.setUserId(parent.getId());
        profile.setNotificationWeekly(true);
        profile.setNotificationChannel("WECHAT");
        profile.setCreatedAt(OffsetDateTime.now());
        profile.setUpdatedAt(OffsetDateTime.now());
        parentProfileMapper.insert(profile);
    }

    private void ensureBinding(User parent, User student, String relation, Long adminId) {
        ParentStudentBinding existing = bindingMapper.selectOne(new LambdaQueryWrapper<ParentStudentBinding>()
                .eq(ParentStudentBinding::getParentId, parent.getId())
                .eq(ParentStudentBinding::getStudentId, student.getId())
                .isNull(ParentStudentBinding::getUnboundAt)
                .last("limit 1"));
        if (existing != null) return;
        ParentStudentBinding binding = new ParentStudentBinding();
        binding.setParentId(parent.getId());
        binding.setStudentId(student.getId());
        binding.setRelation(relation);
        binding.setBoundBy(adminId);
        binding.setBoundAt(OffsetDateTime.now());
        bindingMapper.insert(binding);
    }
}