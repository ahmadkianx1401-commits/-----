/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Exam, SystemConfig, UserAccount, Assignment, AttendanceRecord, ClassSession, Announcement } from './types';
import { api } from './lib/api';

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

export const INITIAL_USERS: UserAccount[] = [
  {
    id: 'user-admin',
    username: 'ahmadkianx1401',
    name: 'احمد کیان حسینی نسب',
    role: 'admin',
    points: 5000,
    assetsValue: 5000,
    purchasedItems: [],
    passwordHistory: []
  },
  {
    id: 'user-principal',
    username: '999888',
    name: 'مدیر آموزشگاه',
    role: 'principal',
    points: 5000,
    assetsValue: 5000,
    purchasedItems: [],
    passwordHistory: []
  }
];

export const INITIAL_EXAMS: Exam[] = [];

// In-Memory Fast Cache for instant client rendering
let memoryConfig: SystemConfig = DEFAULT_CONFIG;
let memoryUsers: UserAccount[] = INITIAL_USERS;
let memoryExams: Exam[] = INITIAL_EXAMS;
let memoryAssignments: Assignment[] = [];
let memoryAttendance: AttendanceRecord[] = [];
let memorySessions: ClassSession[] = [];
let memoryAnnouncements: Announcement[] = [];

// 1. Attendance
export function getAttendance(): AttendanceRecord[] {
  return memoryAttendance;
}

export function saveAttendance(attendance: AttendanceRecord[]) {
  memoryAttendance = attendance;
  api.saveAttendance(attendance).catch(err => console.warn('Sync attendance failed:', err.message));
}

// 2. Class Sessions
export function getClassSessions(): ClassSession[] {
  return memorySessions;
}

export function saveClassSessions(sessions: ClassSession[]) {
  memorySessions = sessions;
}

// 3. System Config
export function getSystemConfig(): SystemConfig {
  return memoryConfig;
}

export function saveSystemConfig(config: SystemConfig) {
  memoryConfig = config;
  api.updateConfig(config).catch(err => console.warn('Sync config failed:', err.message));
}

// 4. Users
export function getUsers(): UserAccount[] {
  return memoryUsers;
}

export function saveUsers(users: UserAccount[]) {
  memoryUsers = users;
}

// 5. Exams
export function getExams(): Exam[] {
  return memoryExams;
}

export function saveExams(exams: Exam[]) {
  memoryExams = exams;
}

// 6. Assignments
export function getAssignments(): Assignment[] {
  return memoryAssignments;
}

export function saveAssignments(assignments: Assignment[]) {
  memoryAssignments = assignments;
}

// 7. Announcements
export function getAnnouncements(): Announcement[] {
  return memoryAnnouncements;
}

// -------------------------------------------------------------
// Asynchronous Initial Full Hydration from Firestore Backend
// -------------------------------------------------------------
export async function initializeDatabaseState(): Promise<{
  config: SystemConfig;
  users: UserAccount[];
  exams: Exam[];
  assignments: Assignment[];
  attendance: AttendanceRecord[];
  sessions: ClassSession[];
  announcements: Announcement[];
}> {
  try {
    const [
      fetchedConfig,
      fetchedUsers,
      fetchedExams,
      fetchedAssignments,
      fetchedAttendance,
      fetchedSessions,
      fetchedAnnouncements
    ] = await Promise.all([
      api.getConfig().catch(() => DEFAULT_CONFIG),
      api.getUsers().catch(() => INITIAL_USERS),
      api.getExams().catch(() => []),
      api.getAssignments().catch(() => []),
      api.getAttendance().catch(() => []),
      api.getClassSessions().catch(() => []),
      api.getAnnouncements().catch(() => [])
    ]);

    memoryConfig = fetchedConfig || DEFAULT_CONFIG;
    memoryUsers = (fetchedUsers && fetchedUsers.length > 0) ? fetchedUsers : INITIAL_USERS;
    memoryExams = fetchedExams || [];
    memoryAssignments = fetchedAssignments || [];
    memoryAttendance = fetchedAttendance || [];
    memorySessions = fetchedSessions || [];
    memoryAnnouncements = fetchedAnnouncements || [];

    return {
      config: memoryConfig,
      users: memoryUsers,
      exams: memoryExams,
      assignments: memoryAssignments,
      attendance: memoryAttendance,
      sessions: memorySessions,
      announcements: memoryAnnouncements
    };
  } catch (error: any) {
    console.error('Error during database state initialization:', error);
    return {
      config: memoryConfig,
      users: memoryUsers,
      exams: memoryExams,
      assignments: memoryAssignments,
      attendance: memoryAttendance,
      sessions: memorySessions,
      announcements: memoryAnnouncements
    };
  }
}
