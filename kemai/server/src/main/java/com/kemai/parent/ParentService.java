package com.kemai.parent;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.kemai.family.ParentStudentBinding;
import com.kemai.family.StudentProfile;
import com.kemai.family.mapper.ParentStudentBindingMapper;
import com.kemai.family.mapper.StudentProfileMapper;
import com.kemai.parent.dto.ChildView;
import com.kemai.school.SchoolClass;
import com.kemai.school.mapper.SchoolClassMapper;
import com.kemai.user.User;
import com.kemai.user.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class ParentService {

    private final ParentStudentBindingMapper bindingMapper;
    private final StudentProfileMapper studentProfileMapper;
    private final SchoolClassMapper classMapper;
    private final UserService userService;

    /**
     * Returns all active bindings for the parent, including archived children.
     * Senior/parent access to historical reports is intentionally preserved.
     */
    public List<ChildView> children(Long parentId) {
        return bindingMapper.selectList(new LambdaQueryWrapper<ParentStudentBinding>()
                        .eq(ParentStudentBinding::getParentId, parentId)
                        .isNull(ParentStudentBinding::getUnboundAt)
                        .orderByAsc(ParentStudentBinding::getBoundAt))
                .stream()
                .map(this::toView)
                .filter(Objects::nonNull)
                .toList();
    }

    private ChildView toView(ParentStudentBinding binding) {
        User student = userService.findById(binding.getStudentId());
        if (student == null) return null;
        String className = null;
        StudentProfile profile = studentProfileMapper.selectById(student.getId());
        if (profile != null && profile.getClassId() != null) {
            SchoolClass schoolClass = classMapper.selectById(profile.getClassId());
            if (schoolClass != null) className = schoolClass.getName();
        }
        return new ChildView(student.getId(), student.getDisplayName(), student.getLoginName(),
                className, student.getStatus(), binding.getRelation(), binding.getBoundAt());
    }
}