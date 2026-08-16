/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  SystemConfig, 
  UserAccount, 
  Exam, 
  Assignment, 
  AttendanceRecord, 
  ClassSession, 
  Announcement, 
  AccessLog,
  StudentSubmission,
  AssignmentSubmission
} from '../types';

const BASE_URL = '/api';

// Helper for fetch with timeout and error handling
async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 12000);

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      let errorMsg = `HTTP ${response.status} ${response.statusText}`;
      try {
        const errorJson = await response.json();
        if (errorJson.error) errorMsg = errorJson.error;
      } catch (e) {
        // ignore
      }
      throw new Error(errorMsg);
    }

    const data = await response.json();
    return data;
  } catch (error: any) {
    clearTimeout(timeoutId);
    console.warn(`API Error [${endpoint}]:`, error.message);
    throw error;
  }
}

export const api = {
  // System Config
  async getConfig(): Promise<SystemConfig> {
    const res = await request<{ success: boolean; config: SystemConfig }>('/config');
    return res.config;
  },

  async updateConfig(config: SystemConfig): Promise<SystemConfig> {
    const res = await request<{ success: boolean; config: SystemConfig }>('/config', {
      method: 'PUT',
      body: JSON.stringify(config),
    });
    return res.config;
  },

  // Users & Authentication
  async getUsers(): Promise<UserAccount[]> {
    const res = await request<{ success: boolean; users: UserAccount[] }>('/users');
    return res.users || [];
  },

  async saveUser(user: UserAccount): Promise<UserAccount> {
    const res = await request<{ success: boolean; user: UserAccount }>(`/users/${encodeURIComponent(user.id)}`, {
      method: 'PUT',
      body: JSON.stringify(user),
    });
    return res.user;
  },

  async deleteUser(userId: string): Promise<boolean> {
    const res = await request<{ success: boolean }>(`/users/${encodeURIComponent(userId)}`, {
      method: 'DELETE',
    });
    return res.success;
  },

  async login(passcode: string): Promise<{ user: UserAccount; token?: string }> {
    return await request<{ user: UserAccount; token?: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ passcode }),
    });
  },

  async registerStudent(passcode: string, name: string, grade: '7' | '8' | '9'): Promise<UserAccount> {
    const res = await request<{ success: boolean; user: UserAccount }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ passcode, name, grade }),
    });
    return res.user;
  },

  // Exams
  async getExams(): Promise<Exam[]> {
    const res = await request<{ success: boolean; exams: Exam[] }>('/exams');
    return res.exams || [];
  },

  async createExam(exam: Exam): Promise<Exam> {
    const res = await request<{ success: boolean; exam: Exam }>('/exams', {
      method: 'POST',
      body: JSON.stringify(exam),
    });
    return res.exam;
  },

  async updateExam(exam: Exam): Promise<Exam> {
    const res = await request<{ success: boolean; exam: Exam }>(`/exams/${encodeURIComponent(exam.id)}`, {
      method: 'PUT',
      body: JSON.stringify(exam),
    });
    return res.exam;
  },

  async deleteExam(examId: string): Promise<boolean> {
    const res = await request<{ success: boolean }>(`/exams/${encodeURIComponent(examId)}`, {
      method: 'DELETE',
    });
    return res.success;
  },

  async submitExam(examId: string, submission: StudentSubmission): Promise<Exam> {
    const res = await request<{ success: boolean; exam: Exam }>(`/exams/${encodeURIComponent(examId)}/submit`, {
      method: 'POST',
      body: JSON.stringify(submission),
    });
    return res.exam;
  },

  // Assignments
  async getAssignments(): Promise<Assignment[]> {
    const res = await request<{ success: boolean; assignments: Assignment[] }>('/assignments');
    return res.assignments || [];
  },

  async createAssignment(assignment: Assignment): Promise<Assignment> {
    const res = await request<{ success: boolean; assignment: Assignment }>('/assignments', {
      method: 'POST',
      body: JSON.stringify(assignment),
    });
    return res.assignment;
  },

  async updateAssignment(assignment: Assignment): Promise<Assignment> {
    const res = await request<{ success: boolean; assignment: Assignment }>(`/assignments/${encodeURIComponent(assignment.id)}`, {
      method: 'PUT',
      body: JSON.stringify(assignment),
    });
    return res.assignment;
  },

  async deleteAssignment(assignmentId: string): Promise<boolean> {
    const res = await request<{ success: boolean }>(`/assignments/${encodeURIComponent(assignmentId)}`, {
      method: 'DELETE',
    });
    return res.success;
  },

  async submitAssignment(assignmentId: string, submission: AssignmentSubmission): Promise<Assignment> {
    const res = await request<{ success: boolean; assignment: Assignment }>(`/assignments/${encodeURIComponent(assignmentId)}/submit`, {
      method: 'POST',
      body: JSON.stringify(submission),
    });
    return res.assignment;
  },

  // Attendance
  async getAttendance(): Promise<AttendanceRecord[]> {
    const res = await request<{ success: boolean; attendance: AttendanceRecord[] }>('/attendance');
    return res.attendance || [];
  },

  async saveAttendance(records: AttendanceRecord[]): Promise<AttendanceRecord[]> {
    const res = await request<{ success: boolean; attendance: AttendanceRecord[] }>('/attendance', {
      method: 'POST',
      body: JSON.stringify({ records }),
    });
    return res.attendance || [];
  },

  // Class Sessions
  async getClassSessions(): Promise<ClassSession[]> {
    const res = await request<{ success: boolean; sessions: ClassSession[] }>('/class-sessions');
    return res.sessions || [];
  },

  async createClassSession(session: ClassSession): Promise<ClassSession> {
    const res = await request<{ success: boolean; session: ClassSession }>('/class-sessions', {
      method: 'POST',
      body: JSON.stringify(session),
    });
    return res.session;
  },

  async deleteClassSession(sessionId: string): Promise<boolean> {
    const res = await request<{ success: boolean }>(`/class-sessions/${encodeURIComponent(sessionId)}`, {
      method: 'DELETE',
    });
    return res.success;
  },

  // Announcements
  async getAnnouncements(): Promise<Announcement[]> {
    const res = await request<{ success: boolean; announcements: Announcement[] }>('/announcements');
    return res.announcements || [];
  },

  async createAnnouncement(announcement: Partial<Announcement>): Promise<Announcement> {
    const res = await request<{ success: boolean; announcement: Announcement }>('/announcements', {
      method: 'POST',
      body: JSON.stringify(announcement),
    });
    return res.announcement;
  },

  async deleteAnnouncement(id: string): Promise<boolean> {
    const res = await request<{ success: boolean }>(`/announcements/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    return res.success;
  },

  // Forum
  async getForumQuestions(): Promise<any[]> {
    const res = await request<{ success: boolean; questions: any[] }>('/forum/questions');
    return res.questions || [];
  },

  async createForumQuestion(question: any): Promise<any> {
    const res = await request<{ success: boolean; question: any }>('/forum/questions', {
      method: 'POST',
      body: JSON.stringify(question),
    });
    return res.question;
  },

  async addForumComment(questionId: string, comment: any): Promise<any> {
    const res = await request<{ success: boolean; question: any }>(`/forum/questions/${encodeURIComponent(questionId)}/comments`, {
      method: 'POST',
      body: JSON.stringify(comment),
    });
    return res.question;
  },

  async likeForumQuestion(questionId: string, userId: string): Promise<any> {
    const res = await request<{ success: boolean; question: any }>(`/forum/questions/${encodeURIComponent(questionId)}/like`, {
      method: 'POST',
      body: JSON.stringify({ userId }),
    });
    return res.question;
  },

  async resolveForumQuestion(questionId: string, commentId: string, responderId: string, scoreReward: number): Promise<any> {
    const res = await request<{ success: boolean; question: any }>(`/forum/questions/${encodeURIComponent(questionId)}/resolve`, {
      method: 'POST',
      body: JSON.stringify({ commentId, responderId, scoreReward }),
    });
    return res.question;
  },

  // Access Logs
  async getAccessLogs(): Promise<AccessLog[]> {
    const res = await request<{ success: boolean; logs: AccessLog[] }>('/logs');
    return res.logs || [];
  },

  async addAccessLog(log: Partial<AccessLog>): Promise<AccessLog> {
    const res = await request<{ success: boolean; log: AccessLog }>('/logs', {
      method: 'POST',
      body: JSON.stringify(log),
    });
    return res.log;
  },

  async clearAccessLogs(): Promise<boolean> {
    const res = await request<{ success: boolean }>('/logs', {
      method: 'DELETE',
    });
    return res.success;
  },

  // Literary Club
  async getLiteraryData(): Promise<{ vocabulary: any[]; poets: any[] }> {
    const res = await request<{ success: boolean; vocabulary: any[]; poets: any[] }>('/literary');
    return { vocabulary: res.vocabulary || [], poets: res.poets || [] };
  },

  async saveLiteraryData(data: { vocabulary?: any[]; poets?: any[] }): Promise<{ vocabulary: any[]; poets: any[] }> {
    const res = await request<{ success: boolean; vocabulary: any[]; poets: any[] }>('/literary', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return { vocabulary: res.vocabulary || [], poets: res.poets || [] };
  },

  // Student Shop & Points
  async purchaseShopItem(userId: string, item: any): Promise<UserAccount> {
    const res = await request<{ success: boolean; user: UserAccount }>('/shop/purchase', {
      method: 'POST',
      body: JSON.stringify({ userId, item }),
    });
    return res.user;
  },

  async rewardPoints(userId: string, pointsDelta: number): Promise<number> {
    const res = await request<{ success: boolean; points: number }>('/shop/reward-points', {
      method: 'POST',
      body: JSON.stringify({ userId, pointsDelta }),
    });
    return res.points;
  },

  // System Wipe / Demo Reset
  async resetDatabase(): Promise<boolean> {
    const res = await request<{ success: boolean }>('/admin/reset-data', {
      method: 'POST',
    });
    return res.success;
  },

  // Migration from localStorage
  async migrateLegacyData(payload: any): Promise<boolean> {
    const res = await request<{ success: boolean }>('/sync/migrate', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.success;
  }
};
