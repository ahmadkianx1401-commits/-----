import React, { useState, useEffect } from 'react';
import { UserAccount, AttendanceRecord, ClassSession } from '../types';
import { api } from '../lib/api';
import { Clock, CheckCircle2, AlertTriangle, Play, Pause, Trash2 } from 'lucide-react';

export default function AttendanceManager({ currentUser, allUsers }: { currentUser: UserAccount, allUsers: UserAccount[] }) {
  const [sessions, setSessions] = useState<ClassSession[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [subject, setSubject] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  useEffect(() => {
    let isMounted = true;
    Promise.all([
      api.getClassSessions().catch(() => []),
      api.getAttendance().catch(() => [])
    ]).then(([sess, att]) => {
      if (isMounted) {
        setSessions(sess);
        setAttendance(att);
      }
    });

    return () => { isMounted = false; };
  }, []);

  const handleStartClass = async () => {
    if (!currentUser || currentUser.role !== 'teacher' || !subject.trim()) return;
    const newSession: ClassSession = {
      id: `session-${Date.now()}`,
      subject: subject.trim(),
      grade: currentUser.grade || '7',
      startTime: new Date().toISOString(),
      teacherId: currentUser.id,
      isActive: true
    };
    const updated = [newSession, ...sessions];
    setSessions(updated);
    setSubject('');
    api.createClassSession(newSession).catch(err => console.warn('Failed to save session:', err));
  };

  const markPresent = (session: ClassSession) => {
    const now = new Date();
    const start = new Date(session.startTime);
    const diffMs = now.getTime() - start.getTime();
    const diffMins = diffMs / 1000 / 60;
    const isLate = diffMins > 2;

    const newRecord: AttendanceRecord = {
      id: `att-${currentUser.id}-${session.id}-${Date.now()}`,
      studentId: currentUser.id,
      studentName: currentUser.name,
      grade: currentUser.grade || '7',
      subject: session.subject,
      classSessionId: session.id,
      status: isLate ? 'late' : 'present',
      entryTime: now.toISOString(),
      isLate,
      lateSeconds: isLate ? Math.floor(diffMs / 1000) : 0,
      markedBy: 'system'
    };
    const updated = [...attendance, newRecord];
    setAttendance(updated);
    api.saveAttendance(updated).catch(err => console.warn('Failed to save attendance:', err));
  };

  return (
    <div className="p-6 bg-white rounded-3xl border shadow-sm" dir="rtl">
      <h2 className="text-xl font-black mb-6">سامانه حضور و غیاب ابری آزمون</h2>
      
      {/* Teacher Interface */}
      {currentUser.role === 'teacher' && (
        <div className="space-y-4 mb-8 p-4 bg-indigo-50 rounded-xl">
          <input 
            value={subject} 
            onChange={(e) => setSubject(e.target.value)}
            placeholder="نام درس"
            className="p-2 border rounded-lg w-full max-w-xs"
          />
          <button onClick={handleStartClass} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-bold">
            <Play className="w-4 h-4"/> شروع کلاس
          </button>
        </div>
      )}

      {/* Attendance List */}
      <div className="space-y-4">
        {sessions.filter(s => s.isActive).length === 0 && (
          <p className="text-sm text-slate-500 py-4">در حال حاضر جلسه کلاسی فعالی برای ثبت حضور وجود ندارد.</p>
        )}
        {sessions.filter(s => s.isActive).map(s => (
          <div key={s.id} className="p-4 border rounded-xl flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-800">{s.subject} - کلاس پایه {s.grade}</h3>
              <p className="text-xs text-slate-500">شروع: {new Date(s.startTime).toLocaleTimeString('fa-IR')}</p>
            </div>
            
            {currentUser.role === 'student' && currentUser.grade === s.grade && (
              <button 
                onClick={() => markPresent(s)}
                disabled={attendance.some(a => a.studentId === currentUser.id && a.classSessionId === s.id)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-bold disabled:bg-slate-300 cursor-pointer disabled:cursor-not-allowed transition-all"
              >
                {attendance.some(a => a.studentId === currentUser.id && a.classSessionId === s.id) ? '✓ حضور ثبت شد' : 'حضوری ثبت کن'}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
