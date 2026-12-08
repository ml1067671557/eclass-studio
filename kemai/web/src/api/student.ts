import { apiGet, apiPost } from '@/api/http';

export interface QuestionCard {
  id: number;
  type: 'SINGLE_CHOICE' | 'MULTIPLE_CHOICE' | 'TRUE_FALSE' | 'MATERIAL';
  stem: string;
  material: string;
  options: Record<string, string>;
  imageFileIds?: number[];
  optionImageIds?: Record<string, number[]>;
}

export interface StudentTodayView {
  displayName: string;
  date: string;
  attempts: number;
  correct: number;
  accuracy: number;
  wrong: number;
  questions: QuestionCard[];
  planBlocks?: Record<string, number>;
}

export interface PaperView {
  id: number;
  title: string;
  subject: string;
  grade: string;
  description: string;
  durationMinutes: number;
  totalScore: number;
  passScore: number;
  questionCount: number;
  bestScore: number;
}

export interface ExamHistory {
  id: number;
  paperTitle: string;
  total: number;
  score: number;
  maxScore: number;
  accuracy: number;
  completedAt: string;
}

export function getExamHistory() {
  return apiGet<ExamHistory[]>('/student/exams/history');
}

export function getPapers() {
  return apiGet<PaperView[]>('/student/papers');
}

export function startPaper(id: number) {
  return apiPost<PracticeSessionView>('/student/papers/' + id + '/start');
}

export interface PracticeSessionView {
  sessionId: number;
  mode: string;
  total: number;
  deadlineAt: string | null;
  examDurationSeconds: number;
  answeredCount: number;
  questions: QuestionCard[];
  paperId: number | null;
  paperTitle: string | null;
  totalScore: number;
  passScore: number;
}

export interface AnswerResult {
  correct: boolean;
  correctAnswers: string[];
  explanation: string;
  cause: string | null;
  knowledgeExtension: string | null;
  examYear: number | null;
  examRegion: string | null;
  duplicateCount: number;
}

export interface ExamSettings {
  questionCount: number;
  durationMinutes: number;
  passScore: number;
}

export interface SessionReviewItem {
  questionId: number;
  position: number;
  type: string;
  stem: string;
  options: Record<string, string>;
  selected: string[];
  correctAnswers: string[];
  explanation: string | null;
  correct: boolean;
  knowledgePoint: string | null;
}

export interface SessionSummary {
  sessionId: number;
  total: number;
  answered: number;
  correct: number;
  accuracy: number;
  completed: boolean;
  review: SessionReviewItem[];
  score: number;
  maxScore: number;
  unanswered: number;
  knowledgePoints: { name: string; questionCount: number; correctCount: number; accuracy: number }[];
}

export function getToday() {
  return apiGet<StudentTodayView>('/student/today');
}

export interface TimelinePeriodView {
  id: number;
  name: string;
  startLabel: string;
  endLabel: string;
  summary: string;
  capital: string;
  events: string[];
  influence: string;
  people: string[];
  mapId: number | null;
  mapName: string | null;
  sources: string[];
}

export interface KnowledgeTreeNode { id: number; name: string; period: string; questionCount: number; attempts?: number; accuracy?: number; lastPracticedAt?: string | null; }
export interface KnowledgeTreeModule { module: string; questionCount: number; points: KnowledgeTreeNode[]; }
export interface KnowledgeTreeEra { era: string; questionCount: number; modules: KnowledgeTreeModule[]; }
export interface KnowledgeTree { eras: KnowledgeTreeEra[]; }

export function getKnowledgeTree() {
  return apiGet<KnowledgeTree>('/student/knowledge-tree');
}

export interface KnowledgePointView {
  id: number;
  name: string;
  period: string;
  module: string;
  questionCount: number;
}

export interface MapNode {
  id: number;
  name: string;
  x: number;
  y: number;
  description: string;
  source: string;
  questionId: number | null;
}

export interface MapView {
  id: number;
  name: string;
  period: string;
  description: string;
  imageFileId: number | null;
  sourceFileId: number | null;
  sourceUrl: string | null;
  sourcePage: number | null;
  nodes: MapNode[];
}

export interface StudentReport {
  displayName: string;
  className: string;
  streakDays: number;
  totalAnswered: number;
  totalCorrect: number;
  accuracy: number;
  weekAnswered: number;
  weekCorrect: number;
  weekAccuracy: number;
  activeDays: number;
  minutes: number;
  masteredWrong: number;
  totalWrong: number;
  knowledgePoints: { id: number; name: string; attempts: number; correctRate: number; status: string }[];
  trend: { date: string; answered: number; accuracy: number }[];
  actions: { title: string; detail: string; route: string }[];
  goalTarget: number;
  goalActual: number;
  goalStatus: string;
  retryCorrect: number;
  retryTotal: number;
  coveredKnowledgePoints: number;
  examCount: number;
  averageExamScore: number;
  unanswered: number;
  visibleMinutes: number;
}

export interface LeaderboardEntry {
  rank: number;
  displayName: string;
  value: number;
  me: boolean;
}

export function recordStudyTime(seconds: number) {
  return apiPost<void>('/student/study-time', { seconds });
}

export function getLeaderboard(type: string, days: number) {
  return apiGet<LeaderboardEntry[]>('/student/leaderboard', { params: { type, days } });
}

export interface KnowledgeRecord {
  id: number;
  name: string;
  period: string;
  module: string;
  attempts: number;
  correct: number;
  wrong: number;
  correctRate: number;
  lastPracticedAt: string | null;
}

export interface AnswerRecord {
  id: number;
  questionId: number;
  stem: string;
  type: string;
  selected: string[];
  correctAnswers: string[];
  correct: boolean;
  createdAt: string;
}

export function getLearningRecords() {
  return apiGet<KnowledgeRecord[]>('/student/learning-records');
}

export function getAnswerRecords(kpId: number) {
  return apiGet<AnswerRecord[]>('/student/learning-records/' + kpId + '/answers');
}

export interface StudentAssignmentView {
  id: number;
  title: string;
  questionCount: number;
  dueAt: string | null;
  status: string;
  progress: number;
  paperId: number | null;
  paperTitle: string | null;
}

export interface PracticeHistoryView {
  id: number;
  mode: string;
  status: string;
  total: number;
  correct: number;
  answered: number;
  startedAt: string;
  completedAt: string | null;
}

export interface NotificationView {
  id: number;
  type: string;
  title: string;
  body: string;
  readAt: string | null;
  createdAt: string;
}

export interface WrongItemView {
  id: number;
  questionId: number;
  stem: string;
  type: string;
  wrongCount: number;
  mastery: 'TODO' | 'REVIEWING' | 'MASTERED';
  lastWrongAt: string;
  selected: string | null;
  correctAnswers: string[];
  explanation: string | null;
  options: Record<string, string>;
  knowledgePoint: string | null;
  cause: string | null;
}

export function getTimeline() {
  return apiGet<TimelinePeriodView[]>('/student/atlas/timeline');
}

export function getWrongItems() {
  return apiGet<WrongItemView[]>('/student/wrong-items');
}

export function updateWrongMastery(id: number, mastered: boolean) {
  return apiPost<void>('/student/wrong-items/' + id + '/mastery', { mastered });
}

export interface StudentSearchResult {
  questions: { id: number; type: string; stem: string; knowledgePoint: string | null }[];
  knowledgePoints: { id: number; name: string; period: string; description: string }[];
}

export function searchStudent(q: string) {
  return apiGet<StudentSearchResult>('/student/search', { params: { q } });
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

export function getGoals() {
  return apiGet<WeeklyGoal[]>('/student/goals');
}

export function respondGoal(id: number, action: 'ACCEPT' | 'ADJUST', targetQuestions?: number) {
  return apiPost<WeeklyGoal>('/student/goals/' + id + '/respond', { action, targetQuestions });
}

export interface ExplainReceipt {
  id: number;
  questionId: number;
  stem: string;
  content: string;
  durationSeconds: number;
  createdAt: string;
}

export function listExplanations() {
  return apiGet<ExplainReceipt[]>('/student/explanations');
}

export function saveExplanation(payload: { questionId: number; content: string; durationSeconds: number }) {
  return apiPost<ExplainReceipt>('/student/explanations', payload);
}

export interface RecommendationView {
  knowledgePointId: number;
  knowledgePointName: string;
  wrongCount: number;
  reason: string;
}

export function getRecommendations() {
  return apiGet<RecommendationView[]>('/student/recommendations');
}

export function getStudentReport() {
  return apiGet<StudentReport>('/student/report');
}

export function getAssignments() {
  return apiGet<StudentAssignmentView[]>('/student/assignments');
}

export function getHistory() {
  return apiGet<PracticeHistoryView[]>('/student/history');
}

export function getNotifications() {
  return apiGet<NotificationView[]>('/student/notifications');
}

export function readNotification(id: number) {
  return apiPost<void>('/student/notifications/' + id + '/read');
}

export function getActiveSession(mode = 'DAILY') {
  return apiGet<PracticeSessionView | null>('/student/sessions/active', { params: { mode } });
}

export function startPractice(
  count = 5,
  mode: 'DAILY' | 'REVIEW' | 'QUIZ' | 'NODE' = 'DAILY',
  knowledgePointId?: number,
  durationMinutes?: number,
  questionId?: number,
  assignmentId?: number,
  onlyPracticed?: boolean,
  block?: string
) {
  return apiPost<PracticeSessionView>('/student/sessions', { mode, count, knowledgePointId, durationMinutes, questionId, assignmentId, onlyPracticed, block });
}

export function getExamSettings() {
  return apiGet<ExamSettings>('/student/exam-settings');
}

export function getKnowledgePoints() {
  return apiGet<KnowledgePointView[]>('/student/knowledge-points');
}

export interface MapGalleryItem {
  id: number;
  name: string;
  period: string;
  description: string;
  imageFileId: number | null;
  nodeCount: number;
}

export function getMaps() {
  return apiGet<MapGalleryItem[]>('/student/atlas/maps');
}

export function getMap(id: number) {
  return apiGet<MapView>('/student/atlas/maps/' + id);
}

export function submitAnswer(sessionId: number, questionId: number, selectedAnswers: string[], durationSeconds: number) {
  return apiPost<AnswerResult>('/student/sessions/' + sessionId + '/answers', {
    questionId,
    selectedAnswers,
    durationSeconds
  });
}

export function completeSession(sessionId: number) {
  return apiPost<SessionSummary>('/student/sessions/' + sessionId + '/complete');
}