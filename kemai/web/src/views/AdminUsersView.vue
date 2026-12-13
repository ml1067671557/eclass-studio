<template>
  <section class="admin-page">
    <div class="page-head">
      <div>
        <span class="kicker">管理员 · 账号域</span>
        <h2>学生与家长账号</h2>
        <p>开号、绑定、停用、归档。所有写操作都会记录审计日志。</p>
      </div>
      <div class="head-actions">
        <el-button @click="exportCsv('users.csv')">导出 CSV</el-button>
        <el-button @click="openBatch">批量开号</el-button>
        <el-button :disabled="selectedUsers.length === 0" @click="renewOpen = true">批量续期 {{ selectedUsers.length || '' }}</el-button>
        <el-button type="primary" @click="openCreate">
          <el-icon><Plus /></el-icon>
          新建账号
        </el-button>
      </div>
    </div>

    <div class="tabs">
      <button :class="['tab', { active: activeTab === 'STUDENT' }]" @click="switchTab('STUDENT')">
        学生 <span>{{ studentTotal }}</span>
      </button>
      <button :class="['tab', { active: activeTab === 'PARENT' }]" @click="switchTab('PARENT')">
        家长 <span>{{ parentTotal }}</span>
      </button>
      <button :class="['tab', { active: activeTab === 'BINDING' }]" @click="switchTab('BINDING')">
        绑定关系 <span>{{ bindings.length }}</span>
      </button>
    </div>

    <section v-if="activeTab !== 'BINDING'" class="panel users-panel">
      <div class="toolbar">
        <el-input v-model="keyword" class="search" aria-label="搜索账号" placeholder="搜索姓名、登录账号、班级" clearable @keyup.enter="loadUsers">
          <template #prefix><el-icon><Search /></el-icon></template>
        </el-input>
        <el-select v-model="statusFilter" aria-label="按账号状态筛选" placeholder="全部状态" clearable class="status-select" @change="loadUsers">
          <el-option label="全部状态" value="" />
          <el-option label="正常" value="ACTIVE" />
          <el-option label="待激活" value="PENDING" />
          <el-option label="已停用" value="DISABLED" />
          <el-option label="已归档" value="ARCHIVED" />
        </el-select>
        <el-button @click="loadUsers">刷新</el-button>
      </div>

      <AsyncState v-if="userError" state="error" title="账号列表加载失败" :detail="userError" retry-label="重新加载" @retry="loadUsers" />

      <template v-else>
        <el-table :data="users" v-loading="loading" class="user-table" row-key="id" @selection-change="onSelectionChange">
        <el-table-column type="selection" width="42" />
        <el-table-column label="姓名" min-width="140">
          <template #default="{ row }">
            <div class="user-cell">
              <span class="avatar">{{ row.displayName?.charAt(0) }}</span>
              <span><strong>{{ row.displayName }}</strong><small>{{ row.loginName }}</small></span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="role" label="角色" width="90">
          <template #default="{ row }">{{ row.role === 'STUDENT' ? '学生' : '家长' }}</template>
        </el-table-column>
        <el-table-column label="班级 / 孩子" min-width="150">
          <template #default="{ row }">
            {{ row.role === 'STUDENT' ? (row.className || '未分班') : (row.relatedNames?.join('、') || '未绑定') }}
          </template>
        </el-table-column>
        <el-table-column label="最近登录" width="150">
          <template #default="{ row }">{{ formatTime(row.lastLoginAt) }}</template>
        </el-table-column>
        <el-table-column label="到期 / 设备" width="150">
          <template #default="{ row }"><small class="expiry">{{ row.expireAt ? formatTime(row.expireAt) : '长期' }} · {{ row.maxDevices }} 台<br />今日 {{ row.studyMinutesToday }} 分钟 · 累计 {{ row.studyMinutesTotal }} 分钟</small></template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusType(row.status)" effect="light">{{ statusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="170" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openSettings(row)">设置</el-button>
            <el-dropdown trigger="click" popper-class="row-more-menu" @command="handleUserCommand($event, row)">
              <el-button link class="more-trigger" :aria-label="'更多操作：' + row.displayName">更多</el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="bind">绑定家长 / 孩子</el-dropdown-item>
                  <el-dropdown-item v-if="row.role === 'STUDENT'" command="archive" divided>{{ row.status === 'ARCHIVED' ? '恢复归档' : '归档学生' }}</el-dropdown-item>
                  <el-dropdown-item v-if="row.status !== 'ARCHIVED'" command="toggle" divided :class="row.status === 'DISABLED' ? '' : 'menu-warn'">{{ row.status === 'DISABLED' ? '恢复账号' : '停用账号' }}</el-dropdown-item>
                  <el-dropdown-item command="reset" divided>重置密码</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
        </el-table-column>
        <template #empty>
          <div class="table-empty">
            <p>{{ hasUserFilters ? '没有找到匹配的账号' : '还没有账号' }}</p>
            <el-button v-if="hasUserFilters" @click="clearUserFilters">清空筛选</el-button>
            <el-button v-else type="primary" @click="openCreate">新建账号</el-button>
          </div>
        </template>
      </el-table>

        <div class="mobile-user-list">
          <article v-for="row in users" :key="row.id" class="mobile-user-card">
            <div class="mobile-user-top">
              <span class="avatar">{{ row.displayName?.charAt(0) }}</span>
              <div class="mobile-user-name"><strong>{{ row.displayName }}</strong><small>{{ row.loginName }}</small></div>
              <el-tag :type="statusType(row.status)" effect="light">{{ statusText(row.status) }}</el-tag>
            </div>
            <div class="mobile-user-meta">
              <span>{{ row.role === 'STUDENT' ? (row.className || '未分班') : (row.relatedNames?.join('、') || '未绑定') }}</span>
              <span>{{ row.expireAt ? formatTime(row.expireAt) : '长期' }} · {{ row.maxDevices }} 台</span>
            </div>
            <div class="mobile-user-actions">
              <el-button link type="primary" @click="openSettings(row)">设置</el-button>
              <el-dropdown trigger="click" popper-class="row-more-menu" @command="handleUserCommand($event, row)">
                <el-button link class="more-trigger" :aria-label="'更多操作：' + row.displayName">更多</el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="bind">绑定家长 / 孩子</el-dropdown-item>
                    <el-dropdown-item v-if="row.role === 'STUDENT'" command="archive" divided>{{ row.status === 'ARCHIVED' ? '恢复归档' : '归档学生' }}</el-dropdown-item>
                    <el-dropdown-item v-if="row.status !== 'ARCHIVED'" command="toggle" divided :class="row.status === 'DISABLED' ? '' : 'menu-warn'">{{ row.status === 'DISABLED' ? '恢复账号' : '停用账号' }}</el-dropdown-item>
                    <el-dropdown-item command="reset" divided>重置密码</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </article>
          <AsyncState v-if="!loading && users.length === 0" state="empty" :description="hasUserFilters ? '没有找到匹配的账号' : '还没有账号'">
            <template #actions>
              <el-button v-if="hasUserFilters" @click="clearUserFilters">清空筛选</el-button>
              <el-button v-else type="primary" @click="openCreate">新建账号</el-button>
            </template>
          </AsyncState>
        </div>

        <div class="pager">
          <span>共 {{ total }} 个账号</span>
          <el-pagination
            v-model:current-page="page"
            :page-size="pageSize"
            :total="total"
            layout="prev, pager, next"
            @current-change="loadUsers"
          />
        </div>
      </template>
    </section>

    <section v-else class="panel binding-panel">
      <div class="toolbar">
        <div><strong>家长与孩子绑定</strong><small>同一对家长-孩子只允许一条有效关系</small></div>
        <el-button type="primary" @click="openBindingCreate">新增绑定</el-button>
      </div>
      <AsyncState v-if="bindingError" state="error" title="绑定关系加载失败" :detail="bindingError" retry-label="重新加载" @retry="loadBindings" />
      <template v-else>
        <el-table :data="bindings" v-loading="loading" row-key="id">
          <el-table-column prop="parentName" label="家长" min-width="140" />
          <el-table-column prop="studentName" label="孩子" min-width="140" />
          <el-table-column label="关系" width="110">
            <template #default="{ row }">{{ relationText(row.relation) }}</template>
          </el-table-column>
          <el-table-column label="绑定时间" width="170">
            <template #default="{ row }">{{ formatTime(row.boundAt) }}</template>
          </el-table-column>
          <el-table-column label="操作" width="120">
            <template #default="{ row }">
              <el-button link type="danger" @click="removeBinding(row)">解除绑定</el-button>
            </template>
          </el-table-column>
        </el-table>
        <AsyncState v-if="!loading && bindings.length === 0" state="empty" description="还没有绑定关系。" />
      </template>
    </section>

    <el-dialog v-model="createOpen" title="新建账号" width="480px" destroy-on-close>
      <el-form ref="createFormRef" :model="createForm" :rules="createRules" label-position="top" class="dialog-form">
        <el-form-item label="账号角色" prop="role">
          <el-radio-group v-model="createForm.role" @change="onCreateRoleChange">
            <el-radio value="STUDENT">学生</el-radio>
            <el-radio value="PARENT">家长</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="姓名" prop="displayName">
          <el-input v-model="createForm.displayName" placeholder="例如：林见夏" />
        </el-form-item>
        <el-form-item label="登录账号" prop="loginName">
          <el-input v-model="createForm.loginName" placeholder="手机号 / 用户名 / 姓名" />
          <small class="field-hint">登录账号全平台唯一；姓名登录会额外检查重名。</small>
        </el-form-item>
        <el-form-item label="初始密码" prop="password">
          <el-input v-model="createForm.password" type="password" show-password placeholder="至少 8 位" />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input v-model="createForm.confirmPassword" type="password" show-password placeholder="再输入一次初始密码" />
        </el-form-item>
        <el-form-item v-if="createForm.role === 'STUDENT'" label="班级" prop="classId">
          <el-select v-model="createForm.classId" placeholder="选择班级" style="width:100%">
            <el-option v-for="c in classes" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
        </el-form-item>
        <p v-if="createError" class="form-error" role="alert">{{ createError }}</p>
      </el-form>
      <template #footer>
        <el-button @click="createOpen = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submitCreate">创建账号</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="batchOpen" title="批量开号" width="680px" destroy-on-close>
      <el-form label-position="top" class="dialog-form">
        <div class="form-grid">
          <el-form-item label="角色"><el-select v-model="batchForm.role"><el-option label="学生" value="STUDENT" /><el-option label="家长" value="PARENT" /></el-select></el-form-item>
          <el-form-item label="账号前缀"><el-input v-model="batchForm.prefix" placeholder="例如：stu2026" /></el-form-item>
          <el-form-item label="数量"><el-input-number v-model="batchForm.count" :min="1" :max="50" /></el-form-item>
          <el-form-item label="到期日期"><el-date-picker v-model="batchForm.expireAt" type="date" value-format="YYYY-MM-DD" placeholder="默认 365 天" style="width:100%" /></el-form-item>
        </div>
        <el-form-item v-if="batchForm.role === 'STUDENT'" label="班级">
          <el-select v-model="batchForm.classId" clearable placeholder="可选" style="width:100%"><el-option v-for="c in classes" :key="c.id" :label="c.name" :value="c.id" /></el-select>
        </el-form-item>
        <el-form-item label="统一初始密码（留空则自动生成）"><el-input v-model="batchForm.password" type="password" show-password placeholder="至少 8 位" /></el-form-item>
      </el-form>
      <template v-if="batchResult.length">
        <div class="batch-result-head"><strong>密码交付单 · {{ batchResult.length }} 个账号</strong><el-button link type="primary" @click="downloadBatch">下载 CSV</el-button></div>
        <el-table :data="batchResult" size="small" max-height="260"><el-table-column prop="loginName" label="账号" /><el-table-column prop="displayName" label="姓名" /><el-table-column prop="password" label="初始密码" /><el-table-column prop="expireAt" label="到期" width="120" /></el-table>
      </template>
      <template #footer><el-button @click="batchOpen = false">关闭</el-button><el-button type="primary" :loading="batchSaving" @click="submitBatch">生成账号</el-button></template>
    </el-dialog>

    <el-dialog v-model="renewOpen" title="批量续期" width="420px" destroy-on-close>
      <p class="renew-hint">已选择 {{ selectedUsers.length }} 个账号。续期后立即生效。</p>
      <el-form label-position="top"><el-form-item label="新到期日期"><el-date-picker v-model="renewDate" type="date" value-format="YYYY-MM-DD" style="width:100%" /></el-form-item></el-form>
      <template #footer><el-button @click="renewOpen = false">取消</el-button><el-button type="primary" :loading="renewing" @click="submitRenew">确认续期</el-button></template>
    </el-dialog>

    <el-dialog v-model="settingsOpen" title="账号期限与设备" width="420px" destroy-on-close>
      <el-form label-position="top" class="dialog-form">
        <el-form-item label="账号"><el-input :model-value="settingsUser?.displayName" disabled /></el-form-item>
        <el-form-item label="到期日期"><el-date-picker v-model="settingsDate" type="date" value-format="YYYY-MM-DD" placeholder="留空表示长期" style="width:100%" /></el-form-item>
        <el-form-item label="最多同时在线设备"><el-input-number v-model="settingsDevices" :min="1" :max="20" style="width:100%" /></el-form-item>
        <p class="field-hint">到期后账号将无法登录；设备数为账号级配置。</p>
        <el-button type="primary" style="width:100%" :loading="settingsSaving" @click="saveSettings">保存设置</el-button>
      </el-form>
    </el-dialog>

    <el-dialog v-model="bindOpen" title="新增家长绑定" width="480px" destroy-on-close>
      <el-form label-position="top" class="dialog-form">
        <el-form-item label="孩子">
          <el-select v-model="bindingForm.studentId" placeholder="选择学生" style="width:100%">
            <el-option v-for="s in students" :key="s.id" :label="s.displayName + ' · ' + (s.className || '未分班')" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="家长">
          <el-select v-model="bindingForm.parentId" placeholder="选择家长" style="width:100%">
            <el-option v-for="p in parents" :key="p.id" :label="p.displayName + ' · ' + p.loginName" :value="p.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="关系">
          <el-select v-model="bindingForm.relation" style="width:100%">
            <el-option label="母亲" value="MOTHER" />
            <el-option label="父亲" value="FATHER" />
            <el-option label="其他监护人" value="GUARDIAN" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="bindOpen = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submitBinding">确认绑定</el-button>
      </template>
    </el-dialog>
  </section>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, reactive, ref } from 'vue';
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus';
import { Plus, Search } from '@element-plus/icons-vue';
import AsyncState from '@/components/AsyncState.vue';
import {
  archiveUser, createBatchUsers, createBinding, createUser, disableUser, enableUser,
  listBindings, listClasses, listUsers, renewBatchUsers, resetPassword, unarchiveUser, unbind, updateUserSettings,
  type BatchCredential, type BindingView, type ClassView, type UserStatus, type UserView
} from '@/api/admin';

const activeTab = ref<'STUDENT' | 'PARENT' | 'BINDING'>('STUDENT');
function exportCsv(name: string) { window.open('/kemai/api/v1/admin/export/' + name, '_blank', 'noopener'); }
const users = ref<UserView[]>([]);
const bindings = ref<BindingView[]>([]);
const classes = ref<ClassView[]>([]);
const students = ref<UserView[]>([]);
const parents = ref<UserView[]>([]);
const loading = ref(false);
const saving = ref(false);
const keyword = ref('');
const statusFilter = ref('');
const userError = ref('');
const bindingError = ref('');
const page = ref(1);
const pageSize = 20;
const total = ref(0);
const studentTotal = ref(0);
const parentTotal = ref(0);

const createOpen = ref(false);
const bindOpen = ref(false);
const settingsOpen = ref(false); const settingsSaving = ref(false);
const settingsUser = ref<UserView | null>(null); const settingsDate = ref(''); const settingsDevices = ref(1);
const selectedUsers = ref<UserView[]>([]);
const batchOpen = ref(false); const batchSaving = ref(false); const batchResult = ref<BatchCredential[]>([]);
const renewOpen = ref(false); const renewing = ref(false); const renewDate = ref('');
const batchForm = reactive({ role: 'STUDENT' as 'STUDENT' | 'PARENT', prefix: '', count: 10, password: '', classId: undefined as number | undefined, expireAt: '' });
function onSelectionChange(rows: UserView[]) { selectedUsers.value = rows; }
function openBatch() { batchForm.role = activeTab.value === 'PARENT' ? 'PARENT' : 'STUDENT'; batchForm.prefix = batchForm.role === 'PARENT' ? 'parent' : 'student'; batchForm.count = 10; batchForm.password = ''; batchForm.classId = undefined; batchForm.expireAt = ''; batchResult.value = []; batchOpen.value = true; }
async function submitBatch() {
  if (!batchForm.prefix.trim()) { ElMessage.warning('请填写账号前缀'); return; }
  if (batchForm.role === 'STUDENT' && !batchForm.classId) { ElMessage.warning('学生批量开号必须选择班级'); return; }
  batchSaving.value = true;
  try {
    batchResult.value = await createBatchUsers({ role: batchForm.role, prefix: batchForm.prefix.trim(), count: batchForm.count, password: batchForm.password || undefined, classId: batchForm.classId, expireAt: batchForm.expireAt ? batchForm.expireAt + 'T23:59:59+08:00' : null });
    ElMessage.success('已生成 ' + batchResult.value.length + ' 个账号');
    await loadUsers();
  } catch (e) { ElMessage.error(e instanceof Error ? e.message : '批量开号失败'); }
  finally { batchSaving.value = false; }
}
function downloadBatch() {
  const rows = [['姓名', '账号', '初始密码', '到期'], ...batchResult.value.map((r) => [r.displayName, r.loginName, r.password, r.expireAt || ''])];
  const csv = '\ufeff' + rows.map((r) => r.map((v) => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a'); a.href = url; a.download = 'kemai-credentials.csv'; a.click(); URL.revokeObjectURL(url);
}
async function submitRenew() {
  if (!renewDate.value) { ElMessage.warning('请选择新到期日期'); return; }
  renewing.value = true;
  try {
    await renewBatchUsers({ userIds: selectedUsers.value.map((u) => u.id), expireAt: renewDate.value + 'T23:59:59+08:00' });
    ElMessage.success('已续期 ' + selectedUsers.value.length + ' 个账号'); renewOpen.value = false; await loadUsers();
  } catch (e) { ElMessage.error(e instanceof Error ? e.message : '批量续期失败'); }
  finally { renewing.value = false; }
}
const createForm = reactive({
  role: 'STUDENT' as 'STUDENT' | 'PARENT',
  displayName: '',
  loginName: '',
  password: '',
  confirmPassword: '',
  classId: undefined as number | undefined
});
const createFormRef = ref<FormInstance>();
const createError = ref('');
const createRules: FormRules = {
  displayName: [{ required: true, message: '请填写姓名', trigger: 'blur' }],
  loginName: [{ required: true, message: '请填写登录账号', trigger: 'blur' }],
  password: [
    { required: true, message: '请填写初始密码', trigger: 'blur' },
    { min: 8, message: '密码至少 8 位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请再次输入初始密码', trigger: 'blur' },
    {
      validator: (_rule: unknown, value: unknown, callback: (error?: string | Error) => void) => {
        if (value !== createForm.password) callback(new Error('两次输入的密码不一致'));
        else callback();
      },
      trigger: 'blur'
    }
  ],
  classId: [{
    validator: (_rule: unknown, value: unknown, callback: (error?: string | Error) => void) => {
      if (createForm.role === 'STUDENT' && !value) callback(new Error('学生账号必须选择班级'));
      else callback();
    },
    trigger: 'change'
  }]
};
function onCreateRoleChange() {
  createError.value = '';
  void createFormRef.value?.clearValidate(['classId']);
}
const bindingForm = reactive({
  studentId: undefined as number | undefined,
  parentId: undefined as number | undefined,
  relation: 'MOTHER'
});

const currentRole = computed(() => activeTab.value === 'BINDING' ? 'STUDENT' : activeTab.value);
const hasUserFilters = computed(() => !!keyword.value.trim() || !!statusFilter.value);
function clearUserFilters() { keyword.value = ''; statusFilter.value = ''; page.value = 1; void loadUsers(); }

async function loadUsers() {
  if (activeTab.value === 'BINDING') return;
  loading.value = true;
  userError.value = '';
  try {
    const result = await listUsers({
      role: currentRole.value,
      status: statusFilter.value || undefined,
      q: keyword.value || undefined,
      page: page.value,
      pageSize
    });
    users.value = result.records;
    total.value = result.total;
    if (activeTab.value === 'STUDENT') studentTotal.value = result.total;
    if (activeTab.value === 'PARENT') parentTotal.value = result.total;
  } catch (e) {
    users.value = [];
    userError.value = e instanceof Error ? e.message : '加载账号失败';
  } finally {
    loading.value = false;
  }
}

async function loadBindings() {
  loading.value = true;
  bindingError.value = '';
  try {
    bindings.value = await listBindings();
  } catch (e) {
    bindings.value = [];
    bindingError.value = e instanceof Error ? e.message : '加载绑定失败';
  } finally {
    loading.value = false;
  }
}

async function switchTab(tab: 'STUDENT' | 'PARENT' | 'BINDING') {
  activeTab.value = tab;
  page.value = 1;
  userError.value = '';
  bindingError.value = '';
  if (tab === 'BINDING') await loadBindings();
  else await loadUsers();
}

function openSettings(row: UserView) {
  settingsUser.value = row; settingsDate.value = row.expireAt ? row.expireAt.slice(0, 10) : '';
  settingsDevices.value = row.maxDevices || 1; settingsOpen.value = true;
}
async function saveSettings() {
  if (!settingsUser.value) return;
  settingsSaving.value = true;
  try {
    await updateUserSettings(settingsUser.value.id, {
      expireAt: settingsDate.value ? settingsDate.value + 'T23:59:59+08:00' : null,
      maxDevices: settingsDevices.value,
    });
    ElMessage.success('账号设置已更新'); settingsOpen.value = false; await loadUsers();
  } catch (e) { ElMessage.error(e instanceof Error ? e.message : '保存失败'); }
  finally { settingsSaving.value = false; }
}

function openCreate() {
  createForm.role = activeTab.value === 'PARENT' ? 'PARENT' : 'STUDENT';
  createForm.displayName = '';
  createForm.loginName = '';
  createForm.password = '';
  createForm.confirmPassword = '';
  createForm.classId = undefined;
  createError.value = '';
  createOpen.value = true;
  void nextTick(() => createFormRef.value?.clearValidate());
}

async function submitCreate() {
  if (!createFormRef.value) return;
  try {
    await createFormRef.value.validate();
  } catch {
    return;
  }
  saving.value = true;
  createError.value = '';
  try {
    await createUser({
      role: createForm.role,
      displayName: createForm.displayName.trim(),
      loginName: createForm.loginName.trim(),
      password: createForm.password,
      classId: createForm.role === 'STUDENT' ? createForm.classId : undefined
    });
    ElMessage.success('账号已创建');
    createOpen.value = false;
    await loadUsers();
  } catch (e) {
    createError.value = e instanceof Error ? e.message : '创建账号失败';
  } finally {
    saving.value = false;
  }
}

async function toggleUser(row: UserView) {
  try {
    if (row.status === 'DISABLED') {
      await enableUser(row.id);
      ElMessage.success('账号已恢复');
    } else {
      await ElMessageBox.confirm('停用后该账号立即无法登录；历史学习记录保留，可随时恢复。', '停用账号', {
        confirmButtonText: '确认停用', cancelButtonText: '取消', type: 'warning'
      });
      await disableUser(row.id);
      ElMessage.success('账号已停用');
    }
    await loadUsers();
  } catch (e) {
    if (e !== 'cancel' && e !== 'close') {
      ElMessage.error(e instanceof Error ? e.message : '操作失败');
    }
  }
}

function handleUserCommand(command: string, row: UserView) {
  if (command === 'bind') void openBind(row);
  else if (command === 'archive') void openArchive(row);
  else if (command === 'toggle') void toggleUser(row);
  else if (command === 'reset') void promptReset(row);
}

async function openArchive(row: UserView) {
  if (row.status === 'ARCHIVED') {
    try {
      await unarchiveUser(row.id);
      ElMessage.success('学生已恢复');
      await loadUsers();
    } catch (e) {
      ElMessage.error(e instanceof Error ? e.message : '操作失败');
    }
    return;
  }
  try {
    await ElMessageBox.confirm('归档后学生不能登录，历史学习记录保留，可以恢复。', '归档学生', {
      confirmButtonText: '确认归档',
      cancelButtonText: '取消',
      type: 'warning'
    });
    await archiveUser(row.id);
    ElMessage.success('学生已归档');
    await loadUsers();
  } catch (e) {
    if (e !== 'cancel' && e !== 'close') {
      ElMessage.error(e instanceof Error ? e.message : '操作失败');
    }
  }
}

async function promptReset(row: UserView) {
  try {
    const result = await ElMessageBox.prompt('输入新的初始密码（至少 8 位）', '重置密码', {
      confirmButtonText: '确认重置',
      cancelButtonText: '取消',
      inputType: 'password',
      inputPattern: /^.{8,64}$/,
      inputErrorMessage: '密码至少 8 位'
    });
    await resetPassword(row.id, result.value);
    ElMessage.success('密码已重置，旧会话已失效');
  } catch (e) {
    if (e !== 'cancel' && e !== 'close') {
      ElMessage.error(e instanceof Error ? e.message : '操作失败');
    }
  }
}

async function openBind(row?: UserView) {
  await loadBindingOptions();
  bindingForm.studentId = row?.role === 'STUDENT' ? row.id : undefined;
  bindingForm.parentId = row?.role === 'PARENT' ? row.id : undefined;
  bindingForm.relation = 'MOTHER';
  bindOpen.value = true;
}

async function loadBindingOptions() {
  try {
    const [studentPage, parentPage] = await Promise.all([
      listUsers({ role: 'STUDENT', pageSize: 100 }),
      listUsers({ role: 'PARENT', pageSize: 100 })
    ]);
    students.value = studentPage.records;
    parents.value = parentPage.records;
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '加载账号选项失败');
  }
}

async function openBindingCreate() {
  await loadBindingOptions();
  bindingForm.studentId = undefined;
  bindingForm.parentId = undefined;
  bindingForm.relation = 'MOTHER';
  bindOpen.value = true;
}

async function submitBinding() {
  if (!bindingForm.studentId || !bindingForm.parentId) {
    ElMessage.warning('请选择孩子和家长');
    return;
  }
  saving.value = true;
  try {
    await createBinding({
      parentId: bindingForm.parentId,
      studentId: bindingForm.studentId,
      relation: bindingForm.relation
    });
    ElMessage.success('绑定成功');
    bindOpen.value = false;
    await loadBindings();
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '绑定失败');
  } finally {
    saving.value = false;
  }
}

async function removeBinding(row: BindingView) {
  try {
    await ElMessageBox.confirm('解除后家长将不再看到这个孩子的数据。', '解除绑定', {
      confirmButtonText: '确认解除',
      cancelButtonText: '取消',
      type: 'warning'
    });
    await unbind(row.id);
    ElMessage.success('已解除绑定');
    await loadBindings();
  } catch (e) {
    if (e !== 'cancel' && e !== 'close') {
      ElMessage.error(e instanceof Error ? e.message : '操作失败');
    }
  }
}

function statusText(status: UserStatus) {
  return { ACTIVE: '正常', PENDING: '待激活', DISABLED: '已停用', ARCHIVED: '已归档' }[status];
}
function statusType(status: UserStatus) {
  return { ACTIVE: 'success', PENDING: 'warning', DISABLED: 'danger', ARCHIVED: 'info' }[status];
}
function relationText(relation: string) {
  return { MOTHER: '母亲', FATHER: '父亲', GUARDIAN: '其他监护人' }[relation] || relation;
}
function formatTime(value: string | null) {
  if (!value) return '从未登录';
  return new Date(value).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
}

onMounted(async () => {
  await Promise.all([
    loadUsers(),
    listUsers({ role: 'PARENT', pageSize: 1 }).then(r => { parentTotal.value = r.total; }).catch(() => undefined),
    listClasses().then(r => { classes.value = r; }).catch(() => undefined),
    listBindings().then(r => { bindings.value = r; }).catch(() => undefined)
  ]);
});
</script>

<style scoped>
.admin-page { max-width: 1180px; margin: 0 auto; padding: 10px clamp(20px, 3vw, 36px) 70px; }
.page-head { display: flex; justify-content: space-between; gap: 18px; align-items: flex-end; padding: 18px 0 22px; }
.head-actions { display: flex; gap: 8px; flex-wrap: wrap; }
.kicker { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral-text); letter-spacing: .1em; }
.page-head h2 { font-size: clamp(28px, 3.3vw, 40px); letter-spacing: -.05em; margin: 8px 0 7px; }
.page-head p { font-size: var(--fs-helper); color: var(--muted); margin: 0; }
.tabs { display: flex; gap: 6px; margin-bottom: 12px; }
.tab { padding: 8px 13px; border-radius: 99px; background: transparent; color: var(--muted); font-size: var(--fs-helper); }
.tab span { font-family: var(--mono); font-size: var(--fs-2xs); opacity: .65; }
.tab.active { background: var(--ink); color: #fff; }
.panel { background: #fff; border: 1px solid var(--line); border-radius: 20px; box-shadow: var(--shadow-soft); overflow: hidden; }
.toolbar { display: flex; align-items: center; gap: 8px; padding: 14px 16px; border-bottom: 1px solid var(--line); }
.toolbar > div { display: flex; flex-direction: column; gap: 3px; margin-right: auto; }
.toolbar > div strong { font-size: 13px; }
.toolbar > div small { font-size: var(--fs-2xs); color: var(--muted); }
.search { max-width: 320px; }
.status-select { width: 130px; }
.user-table { width: 100%; }
.user-cell { display: flex; align-items: center; gap: 8px; }
.user-cell > span:last-child { display: flex; flex-direction: column; line-height: 1.3; }
.user-cell strong { font-size: var(--fs-helper); }
.user-cell small { font-size: var(--fs-2xs); color: var(--muted); }
.avatar { width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; background: var(--coral-soft); color: var(--coral-dark); font-weight: 800; font-size: var(--fs-caption); }
.actions { display: flex; gap: 3px; flex-wrap: wrap; }
.more-trigger { padding: 4px 6px; }
.mobile-user-list { display: none; }
.table-empty { padding: 22px 10px; text-align: center; }
.table-empty p { margin: 0 0 10px; font-size: var(--fs-body); color: var(--ink-2); }
.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0 14px; }
.batch-result-head { display: flex; justify-content: space-between; align-items: center; margin: 14px 0 8px; }
.renew-hint { color: var(--muted); font-size: 13px; margin: 0 0 12px; }
@media (max-width: 760px) { .form-grid { grid-template-columns: 1fr; } }
.pager { display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; border-top: 1px solid var(--line); font-size: var(--fs-2xs); color: var(--muted); }
.dialog-form :deep(.el-form-item__label) { font-size: var(--fs-helper); }
.expiry { font-size: var(--fs-2xs); color: var(--muted); }
.field-hint { font-size: var(--fs-2xs); color: var(--muted); margin-top: 4px; }
.form-error { margin: 0; padding: 8px 10px; border: 1px solid #f0c6bd; border-radius: 10px; background: #fff7f4; color: #8b3f39; font-size: var(--fs-caption); }
.binding-panel .toolbar { align-items: center; }
@media (max-width: 760px) {
  .page-head { align-items: flex-start; flex-direction: column; }
  .toolbar { flex-wrap: wrap; }
  .search { max-width: none; flex: 1 1 100%; }
  .status-select { flex: 1; }
  .tabs { flex-wrap: wrap; }
  .tab { min-height: 44px; }
  .user-table { display: none; }
  .mobile-user-list { display: flex; flex-direction: column; gap: 9px; padding: 12px; }
  .mobile-user-card { border: 1px solid var(--line); border-radius: 14px; padding: 12px; background: #fff; }
  .mobile-user-top { display: flex; align-items: center; gap: 9px; }
  .mobile-user-name { flex: 1; min-width: 0; display: flex; flex-direction: column; }
  .mobile-user-name strong { font-size: var(--fs-helper); }
  .mobile-user-name small { font-size: var(--fs-2xs); color: var(--muted); }
  .mobile-user-meta { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 10px; margin: 9px 0 0; font-size: var(--fs-2xs); color: var(--muted); }
  .mobile-user-actions { display: flex; justify-content: flex-end; gap: 4px; margin-top: 8px; padding-top: 7px; border-top: 1px dashed var(--line); }
  .pager { flex-wrap: wrap; gap: 8px; }
}
</style>