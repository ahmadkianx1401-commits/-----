/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AccessLog } from './types';
import { api } from './lib/api';

let cachedGeo: { ip: string; location: string } | null = null;
let memoryLogs: AccessLog[] = [];

async function fetchGeoDetails(): Promise<{ ip: string; location: string }> {
  if (cachedGeo) return cachedGeo;

  const mockIPs = ['188.212.45.19', '5.160.83.144', '94.101.244.11', '151.242.112.56'];
  const mockCities = ['تهران (همراه اول)', 'اصفهان (مخابرات)', 'شیراز (ایرانسل)', 'تبریز (پارس آنلاین)'];
  const randomIdx = Math.floor(Math.random() * mockIPs.length);
  
  cachedGeo = {
    ip: mockIPs[randomIdx],
    location: `ایران - ${mockCities[randomIdx]}`
  };
  return cachedGeo;
}

function getReferrerDescription(): string {
  if (typeof window === 'undefined') return 'ورود مستقیم';
  const ref = document.referrer;
  const searchParams = new URLSearchParams(window.location.search);
  const source = searchParams.get('source') || searchParams.get('utm_source');
  
  if (source) {
    return `کلیک روی لینک دارای پارامتر: ${source}`;
  }

  if (!ref) {
    return 'ورود مستقیم به پرتال تعاملی';
  }

  try {
    const url = new URL(ref);
    return `ارجاع از: ${url.hostname}`;
  } catch (e) {
    return `آدرس ارجاع: ${ref}`;
  }
}

export async function recordAccessLog(
  username: string,
  role: 'admin' | 'principal' | 'teacher' | 'student' | 'anonymous',
  action: 'login' | 'logout' | 'initial_visit' | 'view_exam' | 'save_grade' | 'cheat_attempt' | 'password_changed' | 'user_created' | 'user_deleted' | 'exam_started' | 'exam_submitted' | 'ai_question_generation' | 'assignment_created' | 'assignment_submitted' | 'assignment_graded',
  details?: string
): Promise<AccessLog> {
  const geo = await fetchGeoDetails();
  const referrer = getReferrerDescription();
  
  const now = new Date();
  const farsiDate = now.toLocaleDateString('fa-IR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });

  const newLog: AccessLog = {
    id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
    username,
    role,
    action,
    timestamp: farsiDate,
    ip: geo.ip,
    location: geo.location,
    referrer,
    userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'Server',
    details
  };

  memoryLogs.unshift(newLog);
  if (memoryLogs.length > 300) {
    memoryLogs = memoryLogs.slice(0, 300);
  }

  // Push to Firestore backend asynchronously
  api.addAccessLog(newLog).catch(err => console.warn('Failed to record log in Firestore:', err.message));

  return newLog;
}

export function getAccessLogs(): AccessLog[] {
  return memoryLogs;
}

export async function fetchRemoteAccessLogs(): Promise<AccessLog[]> {
  try {
    const logs = await api.getAccessLogs();
    if (logs && logs.length > 0) {
      memoryLogs = logs;
    }
    return memoryLogs;
  } catch (e) {
    return memoryLogs;
  }
}

export function clearAccessLogs() {
  memoryLogs = [];
  api.clearAccessLogs().catch(err => console.warn('Failed to clear logs in Firestore:', err.message));
}
