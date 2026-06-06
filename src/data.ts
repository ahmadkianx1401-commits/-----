/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Exam, SystemConfig, UserAccount, Assignment, AttendanceRecord, ClassSession } from './types';

export const DEFAULT_CONFIG: SystemConfig = {
  adminPasscode: 'ahmadkianx1401',
  principalPasscode: '999888',
  deepseekKeys: [
    'sk-b373227c1d1f4716a1d93c1b42cd315c', // DeepSeek Key 1
    'sk-37fc58617e9a4d5ea42aa39a3cc5a22e', // DeepSeek Key 2
    'sk-cca5f4f6d3564de3b0776ac5413d374d', // DeepSeek Key 3
    'sk-ad57e86749b94e4aafc7d21ed4766182', // DeepSeek Key 4
    'sk-de0937a0642445038a8f192b49e5d4cb'  // Seed key 5
  ],
  activeKeyIndex: 0,
  allowedPasscodeMin: 1000,
  allowedPasscodeMax: 9999,
  enableAssignments: true
};

export function getAttendance(): AttendanceRecord[] {
  const stored = localStorage.getItem('exam_portal_attendance_v2');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      return [];
    }
  }
  return [];
}

export function saveAttendance(attendance: AttendanceRecord[]) {
  localStorage.setItem('exam_portal_attendance_v2', JSON.stringify(attendance));
}

export function getClassSessions(): ClassSession[] {
  const stored = localStorage.getItem('exam_portal_sessions_v2');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      return [];
    }
  }
  return [];
}

export function saveClassSessions(sessions: ClassSession[]) {
  localStorage.setItem('exam_portal_sessions_v2', JSON.stringify(sessions));
}



export const INITIAL_USERS: UserAccount[] = [
  {
    id: 'user-admin',
    username: 'ahmadkianx1401',
    name: 'احمد کیان حسینی نسب',
    role: 'admin',
    passwordHistory: []
  },
  {
    id: 'user-principal',
    username: '999888',
    name: 'مدیر آموزشگاه',
    role: 'principal',
    passwordHistory: []
  }
];

export const INITIAL_EXAMS: Exam[] = [];

export function getSystemConfig(): SystemConfig {
  const stored = localStorage.getItem('exam_portal_config_v2');
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      const keys = parsed.deepseekKeys || [];
      const hasAnyNewKey = keys.some((k: string) => 
        k === 'sk-b373227c1d1f4716a1d93c1b42cd315c' || 
        k === 'sk-37fc58617e9a4d5ea42aa39a3cc5a22e' || 
        k === 'sk-cca5f4f6d3564de3b0776ac5413d374d' || 
        k === 'sk-ad57e86749b94e4aafc7d21ed4766182'
      );
      if (!hasAnyNewKey) {
        parsed.deepseekKeys = DEFAULT_CONFIG.deepseekKeys;
        localStorage.setItem('exam_portal_config_v2', JSON.stringify(parsed));
      }
      return parsed;
    } catch (e) {
      return DEFAULT_CONFIG;
    }
  }
  return DEFAULT_CONFIG;
}

export function saveSystemConfig(config: SystemConfig) {
  localStorage.setItem('exam_portal_config_v2', JSON.stringify(config));
}

export function getUsers(): UserAccount[] {
  const stored = localStorage.getItem('exam_portal_users_v2');
  if (stored) {
    try {
      const parsed = JSON.parse(stored) as UserAccount[];
      // Keep only non-teacher accounts as requested (only manager and logged-in student)
      const filtered = parsed.filter(u => u.role !== 'teacher');
      if (filtered.length === 0) {
        return INITIAL_USERS;
      }
      return filtered;
    } catch (e) {
      return INITIAL_USERS;
    }
  }
  localStorage.setItem('exam_portal_users_v2', JSON.stringify(INITIAL_USERS));
  return INITIAL_USERS;
}

export function saveUsers(users: UserAccount[]) {
  localStorage.setItem('exam_portal_users_v2', JSON.stringify(users));
}

export function getExams(): Exam[] {
  const stored = localStorage.getItem('exam_portal_exams_v2');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      return INITIAL_EXAMS;
    }
  }
  localStorage.setItem('exam_portal_exams_v2', JSON.stringify(INITIAL_EXAMS));
  return INITIAL_EXAMS;
}

export function saveExams(exams: Exam[]) {
  localStorage.setItem('exam_portal_exams_v2', JSON.stringify(exams));
}

export function getAssignments(): Assignment[] {
  const stored = localStorage.getItem('exam_portal_assignments_v2');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      return [];
    }
  }
  return [];
}

export function saveAssignments(assignments: Assignment[]) {
  localStorage.setItem('exam_portal_assignments_v2', JSON.stringify(assignments));
}
