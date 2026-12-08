import { apiGet, apiPost, apiPut, http } from '@/api/http';

export interface ChildView {
  id: number;
  displayName: string;
  loginName: string;
  className: string | null;
  status: 'PENDING' | 'ACTIVE' | 'DISABLED' | 'ARCHIVED';
  relation: string;
  boundAt: string;
}

export interface ReportPayload {
  child: {
    id: number;
    displayName: string;
    loginName: string;
    status: string;
    className: string;
  };
  period: { start: string; end: string };
  stats: {
    attempts: number;
    correct: number;
    accuracy: number;
    activeDays: number;
    sessions: number;
    wrong: number;
  };
  diagnosis: string;
  weakPoints?: { id: number; name: string; wrong_count: number }[];
  nextAction?: string;
  sections: { title: string; copy: string }[];
  actions: string[];
}

export interface WeeklyReportView {
  periodStart: string;
  periodEnd: string;
  source: 'SCHEDULED' | 'ON_DEMAND';
  payload: ReportPayload;
}

export interface ParentSettings {
  notificationWeekly: boolean;
  notificationChannel: string;
  children: { id: number; display_name: string; login_name: string; class_name: string | null; relation: string }[];
}

export function getParentSettings() {
  return apiGet<ParentSettings>('/parent/settings');
}

export function updateParentSettings(payload: { notificationWeekly: boolean; notificationChannel: string }) {
  return apiPut<void>('/parent/settings', payload);
}

export function changeParentPassword(payload: { currentPassword: string; newPassword: string }) {
  return apiPost<void>('/parent/password', payload);
}

export function listChildren() {
  return apiGet<ChildView[]>('/parent/children');
}

export function getWeeklyReport(childId: number) {
  return apiGet<WeeklyReportView>('/parent/children/' + childId + '/report');
}

export function getWeeklyReportHistory(childId: number) {
  return apiGet<WeeklyReportView[]>('/parent/children/' + childId + '/reports');
}

export function createReportShare(childId: number) {
  return apiPost<{ token: string; expiresAt: string }>('/parent/children/' + childId + '/report/share');
}

export function revokeReportShare(childId: number) {
  return http.delete('/parent/children/' + childId + '/report/share') as Promise<void>;
}

export function getSharedReport(token: string) {
  return apiGet<WeeklyReportView>('/public/reports/' + encodeURIComponent(token));
}

export interface WeeklyGoal {
  id: number;
  studentId: number;
  studentName: string | null;
  parentId: number;
  parentName: string | null;
  weekStart: string;
  targetQuestions: number;
  actualQuestions: number;
  accuracy: number;
  focusNote: string | null;
  status: string;
  createdAt: string;
}

export function listGoals(childId: number) {
  return apiGet<WeeklyGoal[]>('/parent/children/' + childId + '/goals');
}

export function proposeGoal(childId: number, payload: { targetQuestions: number; focusNote?: string }) {
  return apiPost<WeeklyGoal>('/parent/children/' + childId + '/goals', payload);
}

export interface WorksheetQuestion {
  id: number;
  type: string;
  stem: string;
  material: string | null;
  options: Record<string, string>;
  correctAnswers: string[];
  explanation: string | null;
}

export function getWorksheet(childId: number) {
  return apiGet<WorksheetQuestion[]>('/parent/children/' + childId + '/worksheet');
}

export interface ExplainReceipt {
  id: number;
  questionId: number;
  stem: string;
  content: string;
  durationSeconds: number;
  createdAt: string;
}

export function listChildExplanations(childId: number) {
  return apiGet<ExplainReceipt[]>('/parent/children/' + childId + '/explanations');
}

export interface AssignmentTarget {
  studentId: number;
  studentName: string;
  status: string;
  progress: number;
}

export interface AssignmentView {
  id: number;
  title: string;
  questionCount: number;
  dueAt: string | null;
  status: string;
  createdAt: string;
  targets: AssignmentTarget[];
}

export function listAssignments() {
  return apiGet<AssignmentView[]>('/parent/assignments');
}

export interface ParentPaper {
  id: number;
  title: string;
  description: string;
  durationMinutes: number;
  totalScore: number;
  passScore: number;
  questionCount: number;
}

export function listParentPapers() {
  return apiGet<ParentPaper[]>('/parent/papers');
}

export interface ParentKnowledgePoint {
  id: number;
  name: string;
  period: string;
  module: string;
  questionCount: number;
}

export function listParentKnowledgePoints() {
  return apiGet<ParentKnowledgePoint[]>('/parent/knowledge-points');
}

export function createAssignment(payload: { title: string; questionCount: number; dueAt?: string | null; studentIds: number[]; paperId?: number | null; knowledgePointId?: number | null }) {
  return apiPost<AssignmentView>('/parent/assignments', payload);
}

export interface ParentNotification {
  id: number;
  type: string;
  title: string;
  body: string;
  readAt: string | null;
  createdAt: string;
}

export function listParentNotifications() {
  return apiGet<ParentNotification[]>('/parent/notifications');
}

export function readParentNotification(id: number) {
  return apiPost<void>('/parent/notifications/' + id + '/read');
}