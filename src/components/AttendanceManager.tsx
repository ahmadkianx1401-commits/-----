import React, { useState, useEffect } from 'react';
import { UserAccount, AttendanceRecord, ClassSession } from '../types';
import { getAttendance, saveAttendance, getClassSessions, saveClassSessions } from '../data';
import { Clock, CheckCircle2, AlertTriangle, Play, Pause, Trash2 } from 'lucide-react';

export default function AttendanceManager({ currentUser, allUsers }: { currentUser: UserAccount, allUsers: UserAccount[] }) {
  const [sessions, setSessions] = useState<ClassSession[]>(getClassSessions());
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(getAttendance());
  const [subject, setSubject] = useState('');
  
  useEffect(() => {
    // Refresh interval...
  }, []);

  const handleStartClass = () => {
    if (!currentUser || currentUser.role !== 'teacher') return;
    const newSession: ClassSession = {
      id: `session-${Date.now()}`,
      subject,
      grade: currentUser.grade || '7', // Assuming teacher has grade context
      startTime: new Date().toISOString(),
      teacherId: currentUser.id,
      isActive: true
    };
    const updated = [newSession, ...sessions];
    setSessions(updated);
    saveClassSessions(updated);
  };

  const markPresent = (session: ClassSession) => {
    const now = new Date();
    const start = new Date(session.startTime);
    const diffMs = now.getTime() - start.getTime();
    const diffMins = diffMs / 1000 / 60;
    const isLate = diffMins > 2;

    const newRecord: AttendanceRecord = {
      id: `att-${Date.now()}`,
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
    saveAttendance(updated);
  };

  return (
    <div className="p-6 bg-white rounded-3xl border shadow-sm">
      <h2 className="text-xl font-black mb-6">سامانه حضور و غیاب آزمون</h2>
      
      {/* Teacher Interface */}
      {currentUser.role === 'teacher' && (
        <div className="space-y-4 mb-8 p-4 bg-indigo-50 rounded-xl">
          <input 
            value={subject} 
            onChange={(e) => setSubject(e.target.value)}
            placeholder="نام درس"
            className="p-2 border rounded-lg"
          />
          <button onClick={handleStartClass} className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg">
            <Play className="w-4 h-4"/> شروع کلاس
          </button>
        </div>
      )}

      {/* Attendance List */}
      <div className="space-y-4">
        {sessions.filter(s => s.isActive).map(s => (
          <div key={s.id} className="p-4 border rounded-xl flex items-center justify-between">
            <div>
              <h3 className="font-bold">{s.subject} - کلاس پایه {s.grade}</h3>
              <p className="text-xs text-slate-500">شروع: {new Date(s.startTime).toLocaleTimeString('fa-IR')}</p>
            </div>
            
            {currentUser.role === 'student' && currentUser.grade === s.grade && (
              <button 
                onClick={() => markPresent(s)}
                disabled={attendance.some(a => a.studentId === currentUser.id && a.classSessionId === s.id)}
                className="bg-emerald-600 text-white px-4 py-2 rounded-lg font-bold disabled:bg-slate-300"
              >
                حضوری ثبت کن
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
