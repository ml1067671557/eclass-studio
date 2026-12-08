package com.kemai.admin;

import com.kemai.admin.dto.BindingRequest;
import com.kemai.admin.dto.CreateUserRequest;
import com.kemai.audit.AuditService;
import com.kemai.common.BusinessException;
import com.kemai.family.mapper.ParentProfileMapper;
import com.kemai.family.mapper.ParentStudentBindingMapper;
import com.kemai.family.mapper.StudentProfileMapper;
import com.kemai.school.mapper.SchoolClassMapper;
import com.kemai.user.User;
import com.kemai.user.UserService;
import com.kemai.user.mapper.UserMapper;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdminAccountServiceTest {

    @Mock UserMapper userMapper;
    @Mock UserService userService;
    @Mock SchoolClassMapper classMapper;
    @Mock StudentProfileMapper studentProfileMapper;
    @Mock ParentProfileMapper parentProfileMapper;
    @Mock ParentStudentBindingMapper bindingMapper;
    @Mock AuditService auditService;

    @InjectMocks AdminAccountService service;

    @Test
    void duplicateLoginNameIsRejected() {
        when(userService.findByLoginName("linjianxia")).thenReturn(user(1L, "STUDENT"));

        CreateUserRequest request = new CreateUserRequest(
                "STUDENT", "林见夏", "linjianxia", "Password@123", 1L, null, null);

        assertThatThrownBy(() -> service.createUser(request))
                .isInstanceOfSatisfying(BusinessException.class,
                        ex -> assertThat(ex.getCode()).isEqualTo("LOGIN_NAME_CONFLICT"));
        verify(userMapper, never()).insert(any(User.class));
    }

    @Test
    void duplicateDisplayNameIsRejectedWhenLoginIsName() {
        when(userService.findByLoginName("林见夏")).thenReturn(null);
        when(userService.findByDisplayName("林见夏")).thenReturn(user(2L, "STUDENT"));

        CreateUserRequest request = new CreateUserRequest(
                "STUDENT", "林见夏", "林见夏", "Password@123", 1L, null, null);

        assertThatThrownBy(() -> service.createUser(request))
                .isInstanceOfSatisfying(BusinessException.class,
                        ex -> assertThat(ex.getCode()).isEqualTo("LOGIN_NAME_CONFLICT"));
    }

    @Test
    void duplicateActiveBindingIsRejected() {
        User parent = user(10L, "PARENT");
        User student = user(20L, "STUDENT");
        when(userService.findById(10L)).thenReturn(parent);
        when(userService.findById(20L)).thenReturn(student);
        when(bindingMapper.selectCount(any())).thenReturn(1L);

        BindingRequest request = new BindingRequest(10L, 20L, "MOTHER");

        assertThatThrownBy(() -> service.createBinding(request))
                .isInstanceOfSatisfying(BusinessException.class,
                        ex -> assertThat(ex.getCode()).isEqualTo("BINDING_CONFLICT"));
    }

    private User user(Long id, String role) {
        User user = new User();
        user.setId(id);
        user.setRole(role);
        user.setStatus("ACTIVE");
        user.setDisplayName("测试用户");
        user.setLoginName("test" + id);
        return user;
    }
}