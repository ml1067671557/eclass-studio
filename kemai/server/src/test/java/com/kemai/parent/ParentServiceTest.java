package com.kemai.parent;

import com.kemai.family.ParentStudentBinding;
import com.kemai.family.mapper.ParentStudentBindingMapper;
import com.kemai.family.mapper.StudentProfileMapper;
import com.kemai.parent.dto.ChildView;
import com.kemai.school.mapper.SchoolClassMapper;
import com.kemai.user.User;
import com.kemai.user.UserService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.OffsetDateTime;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ParentServiceTest {

    @Mock ParentStudentBindingMapper bindingMapper;
    @Mock StudentProfileMapper studentProfileMapper;
    @Mock SchoolClassMapper classMapper;
    @Mock UserService userService;

    @InjectMocks ParentService service;

    @Test
    void archivedChildIsStillVisibleToParent() {
        ParentStudentBinding binding = new ParentStudentBinding();
        binding.setId(1L);
        binding.setParentId(10L);
        binding.setStudentId(20L);
        binding.setRelation("MOTHER");
        binding.setBoundAt(OffsetDateTime.now());

        User student = new User();
        student.setId(20L);
        student.setDisplayName("林见夏");
        student.setLoginName("linjianxia");
        student.setStatus("ARCHIVED");

        when(bindingMapper.selectList(any())).thenReturn(List.of(binding));
        when(userService.findById(20L)).thenReturn(student);

        List<ChildView> children = service.children(10L);

        assertThat(children).hasSize(1);
        assertThat(children.get(0).status()).isEqualTo("ARCHIVED");
        assertThat(children.get(0).displayName()).isEqualTo("林见夏");
    }
}