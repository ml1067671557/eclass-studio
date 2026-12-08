import { apiGet, apiPost, http } from '@/api/http';

export type Role = 'STUDENT' | 'PARENT' | 'ADMIN';
export type UserStatus = 'PENDING' | 'ACTIVE' | 'DISABLED' | 'ARCHIVED';

export interface UserView {
  id: number;
  loginName: string;
  displayName: string;
  role: Role;
  status: UserStatus;
  className: string | null;
  relatedNames: string[];
  lastLoginAt: string | null;
  expireAt: string | null;
  maxDevices: number;
  studyMinutesToday: number;
  studyMinutesTotal: number;
  createdAt: string;
}

export interface PageResponse<T> {
  records: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface BindingView {
  id: number;
  parentId: number;
  parentName: string;
  studentId: number;
  studentName: string;
  relation: 'MOTHER' | 'FATHER' | 'GUARDIAN';
  boundAt: string;
  unboundAt: string | null;
}

export interface ClassView {
  id: number;
  name: string;
  grade: string;
}

export interface CreateUserPayload {
  role: 'STUDENT' | 'PARENT';
  displayName: string;
  loginName: string;
  password: string;
  classId?: number | null;
}

export function listUsers(params: {
  role?: Role;
  status?: string;
  q?: string;
  page?: number;
  pageSize?: number;
}) {
  return apiGet<PageResponse<UserView>>('/admin/users', { params });
}

export function createUser(payload: CreateUserPayload) {
  return apiPost<UserView>('/admin/users', payload);
}

export interface BatchCredential {
  id: number;
  displayName: string;
  loginName: string;
  password: string;
  expireAt: string;
}

export function createBatchUsers(payload: {
  role: 'STUDENT' | 'PARENT';
  prefix: string;
  count: number;
  password?: string;
  classId?: number | null;
  expireAt?: string | null;
}) {
  return apiPost<BatchCredential[]>('/admin/users/batch', payload);
}

export function renewBatchUsers(payload: { userIds: number[]; expireAt: string }) {
  return apiPost<number>('/admin/users/batch-renew', payload);
}

export function updateUserSettings(id: number, payload: { expireAt: string | null; maxDevices: number }) {
  return apiPost<UserView>('/admin/users/' + id + '/settings', payload);
}

export function disableUser(id: number) {
  return apiPost<UserView>('/admin/users/' + id + '/disable');
}

export function enableUser(id: number) {
  return apiPost<UserView>('/admin/users/' + id + '/enable');
}

export function archiveUser(id: number) {
  return apiPost<UserView>('/admin/users/' + id + '/archive');
}

export function unarchiveUser(id: number) {
  return apiPost<UserView>('/admin/users/' + id + '/unarchive');
}

export function resetPassword(id: number, newPassword: string) {
  return apiPost<void>('/admin/users/' + id + '/reset-password', { newPassword });
}

export function listBindings() {
  return apiGet<BindingView[]>('/admin/bindings');
}

export function createBinding(payload: { parentId: number; studentId: number; relation: string }) {
  return apiPost<BindingView>('/admin/bindings', payload);
}

export function unbind(id: number, reason?: string) {
  return http.delete('/admin/bindings/' + id, { params: { reason } }) as Promise<void>;
}

export function listClasses() {
  return apiGet<ClassView[]>('/admin/classes');
}

export interface ExamSettings {
  questionCount: number;
  durationMinutes: number;
  passScore: number;
}

export function getExamSettings() {
  return apiGet<ExamSettings>('/admin/exam-settings');
}

export function updateExamSettings(settings: ExamSettings) {
  return http.put('/admin/exam-settings', settings) as Promise<ExamSettings>;
}

export interface FileView {
  id: number;
  originalName: string;
  contentType: string;
  sizeBytes: number;
  createdAt: string;
  url: string | null;
}

export function listFiles() {
  return apiGet<FileView[]>('/files');
}

export async function uploadFile(file: File, attempts = 2) {
  let lastError: unknown;
  for (let i = 0; i < attempts; i++) {
    const form = new FormData();
    form.append('file', file);
    try {
      return await (http.post('/files', form) as Promise<FileView>);
    } catch (e) {
      lastError = e;
      if (i < attempts - 1) await new Promise(r => setTimeout(r, 600));
    }
  }
  throw lastError;
}

export function deleteFile(id: number) {
  return http.delete('/files/' + id) as Promise<void>;
}

export interface ClassOverview {
  id: number;
  name: string;
  grade: string;
  studentCount: number;
  activeStudents: number;
  accuracy: number;
  mastery: number;
}

export interface AuditLog {
  id: number;
  actorName: string | null;
  actorRole: string | null;
  action: string;
  targetType: string | null;
  targetId: number | null;
  reason: string | null;
  createdAt: string;
}

export function listClassOverview() {
  return apiGet<ClassOverview[]>('/admin/classes/overview');
}

export function createClass(payload: { name: string; grade: string }) {
  return apiPost<{ id: number; name: string; grade: string }>('/admin/classes', payload);
}

export function assignClassStudents(id: number, studentIds: number[]) {
  return apiPost<void>('/admin/classes/' + id + '/students', { studentIds });
}

export function graduateClass(id: number) {
  return apiPost<void>('/admin/classes/' + id + '/graduate');
}

export function listAuditLogs(params: { q?: string; page?: number; size?: number }) {
  return apiGet<{ items: AuditLog[]; total: number; page: number; size: number }>('/admin/audit-logs', { params });
}

export function runAssignmentReminders() {
  return apiPost<void>('/admin/assignments/reminders/run');
}

export interface QuestionHealth {
  overall: { total: number; published: number; pending_review: number; zero_attempts: number; missing_explanations: number; short_explanations: number; structured_explanations: number };
  knowledgePoints: { id: number; name: string; total: number; published: number; zero_attempts: number; pending_review: number; missing_explanations: number; short_explanations: number; structured_explanations: number; accuracy: number }[];
}

export function getQuestionHealth() {
  return apiGet<QuestionHealth>('/admin/questions/health');
}

export interface AdminTriageItem {
  id: number; stem: string; question_type: string; source: string | null; status: string; review_status: string; content_state: string; updated_at: string;
}
export function listTriage(state = 'ALL') {
  return apiGet<AdminTriageItem[]>('/admin/triage', { params: { state } });
}
export function markTriageReady(id: number) {
  return apiPost<void>('/admin/triage/' + id + '/ready');
}

export interface AdminPaper {
  id: number;
  title: string;
  grade: string | null;
  duration_minutes: number;
  total_score: number;
  pass_score: number;
  status: string;
  class_id: number | null;
  question_count: number;
}

export function listAdminPapers() {
  return apiGet<AdminPaper[]>('/admin/papers');
}

export function createAdminPaper(payload: { title: string; durationMinutes: number; description?: string }) {
  return apiPost<AdminPaper>('/admin/papers', payload);
}

export interface AdminPaperDetail extends AdminPaper {
  description: string;
  questions: { question_id: number; stem: string; question_type: string; position: number; score: number; kp_name: string | null }[];
}

export function getAdminPaper(id: number) {
  return apiGet<AdminPaperDetail>('/admin/papers/' + id);
}

export function saveAdminPaper(id: number, payload: { title: string; description: string; durationMinutes: number; totalScore: number; passScore: number; classId: number | null; questions: { questionId: number; score: number }[] }) {
  return http.put('/admin/papers/' + id, payload) as Promise<AdminPaperDetail>;
}

export interface AdminTodo {
  key: string;
  label: string;
  count: number;
  route: string;
  severity: string;
}

export function getAdminToday() {
  return apiGet<{ items: AdminTodo[] }>('/admin/today');
}

export interface AdminKnowledgePoint {
  id: number;
  name: string;
  period: string;
  module: string;
  description: string;
}

export interface AdminQuestionView {
  id: number;
  type: string;
  stem: string;
  options: Record<string, string>;
  correctAnswers: string[];
  explanation: string | null;
  material: string | null;
  source: string | null;
  sourceUrl: string | null;
  sourceSite: string | null;
  licenseNote: string | null;
  examYear: number | null;
  examRegion: string | null;
  duplicateCount: number;
  knowledgeExtension: string | null;
  fingerprint: string | null;
  reviewStatus: string;
  reviewComment: string | null;
  version: number;
  attemptCount: number;
  correctRate: number;
  discrimination: number | null;
  difficulty: number;
  grade: string;
  status: string;
  knowledgePoints: { id: number; name: string; period: string }[];
  createdAt: string;
  updatedAt: string;
}

export interface AdminQuestionRequest {
  type: string;
  stem: string;
  options: Record<string, string>;
  correctAnswers: string[];
  explanation?: string | null;
  material?: string | null;
  source?: string | null;
  sourceUrl?: string | null;
  sourceSite?: string | null;
  licenseNote?: string | null;
  examYear?: number | null;
  examRegion?: string | null;
  duplicateCount?: number;
  knowledgeExtension?: string | null;
  reviewStatus?: string | null;
  reviewComment?: string | null;
  difficulty?: number;
  grade?: string;
  status?: string;
  knowledgePointIds?: number[];
}

export function listAdminQuestions(params: {
  q?: string; type?: string; status?: string; grade?: string;
  knowledgePointId?: number; reviewStatus?: string; page?: number; size?: number;
}) {
  return apiGet<{ items: AdminQuestionView[]; total: number; published: number; page: number; size: number }>('/admin/questions', { params });
}

export function getAdminQuestion(id: number) {
  return apiGet<AdminQuestionView>('/admin/questions/' + id);
}

export function createAdminQuestion(payload: AdminQuestionRequest) {
  return apiPost<AdminQuestionView>('/admin/questions', payload);
}

export function updateAdminQuestion(id: number, payload: AdminQuestionRequest) {
  return http.put('/admin/questions/' + id, payload) as Promise<AdminQuestionView>;
}

export interface AdminQuestionVersion { id: number; version: number; editorId: number | null; createdAt: string; }
export function listAdminQuestionVersions(id: number) {
  return apiGet<AdminQuestionVersion[]>('/admin/questions/' + id + '/versions');
}

export function reviewAdminQuestion(id: number, decision: 'APPROVE' | 'REJECT' | 'PENDING', comment?: string) {
  return apiPost<AdminQuestionView>('/admin/questions/' + id + '/review', { decision, comment });
}

export function archiveAdminQuestion(id: number) {
  return apiPost<void>('/admin/questions/' + id + '/archive');
}

export function listAdminKnowledgePoints() {
  return apiGet<AdminKnowledgePoint[]>('/admin/questions/knowledge-points');
}

export interface ImportPreviewRow {
  rowNumber: number;
  status: 'VALID' | 'INVALID' | 'DUPLICATE';
  message: string;
  data: QuestionImportRow;
}

export interface ImportPreview {
  total: number;
  valid: number;
  invalid: number;
  duplicates: number;
  rows: ImportPreviewRow[];
  errors: { rowNumber: number; message: string }[];
}

export interface ImportBatch {
  id: number;
  fileName: string;
  totalRows: number;
  importedRows: number;
  failedRows: number;
  status: string;
  createdAt: string;
}

export interface QuestionImportRow {
  type: string;
  stem: string;
  options?: Record<string, string>;
  correctAnswers: string[];
  explanation?: string;
  material?: string;
  source?: string;
  difficulty?: number;
  grade?: string;
  knowledgePointIds?: number[];
  sourceUrl?: string;
  sourceSite?: string;
  licenseNote?: string;
  examYear?: number | null;
  examRegion?: string;
  duplicateCount?: number;
  knowledgeExtension?: string;
}

export function importQuestions(rows: QuestionImportRow[]) {
  return http.post('/admin/questions/import', rows) as Promise<{ imported: number }>;
}

export function previewQuestions(rows: QuestionImportRow[]) {
  return http.post('/admin/questions/import/preview', rows) as Promise<ImportPreview>;
}

export function previewQuestionsCsv(file: File, mapping?: Record<string, string>) {
  const form = new FormData(); form.append('file', file); if (mapping) form.append('mapping', JSON.stringify(mapping));
  return http.post('/admin/questions/import/preview/csv', form) as Promise<ImportPreview>;
}

export function previewQuestionsExcel(file: File, mapping?: Record<string, string>) {
  const form = new FormData(); form.append('file', file); if (mapping) form.append('mapping', JSON.stringify(mapping));
  return http.post('/admin/questions/import/preview/excel', form) as Promise<ImportPreview>;
}

export function extractDocument(file: File) {
  const form = new FormData(); form.append('file', file);
  return http.post('/admin/questions/import/extract', form) as Promise<{ text: string }>;
}

export function getCsvHeaders(file: File) {
  const form = new FormData(); form.append('file', file);
  return http.post('/admin/questions/import/headers/csv', form) as Promise<string[]>;
}

export function getExcelHeaders(file: File) {
  const form = new FormData(); form.append('file', file);
  return http.post('/admin/questions/import/headers/excel', form) as Promise<string[]>;
}

export function commitImport(fileName: string, rows: QuestionImportRow[]) {
  return http.post('/admin/questions/import/commit', { fileName, rows }) as Promise<{ batchId: number; imported: number }>;
}

export function listImportBatches() {
  return apiGet<ImportBatch[]>('/admin/questions/import/batches');
}

export function rollbackImportBatch(id: number) {
  return apiPost<{ archived: number }>('/admin/questions/import/batches/' + id + '/rollback');
}

export function importQuestionsCsv(file: File) {
  const form = new FormData();
  form.append('file', file);
  return http.post('/admin/questions/import/csv', form) as Promise<{ imported: number }>;
}

export function importQuestionsExcel(file: File) {
  const form = new FormData();
  form.append('file', file);
  return http.post('/admin/questions/import/excel', form) as Promise<{ imported: number }>;
}