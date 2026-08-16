/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LogOut, Shield, Sparkles, BookOpen, User, 
  HelpCircle, Coffee, Compass, ArrowRightCircle, Sparkle, Eye, Layout, GraduationCap,
  Palette, BarChart3, GraduationCap as CapIcon, Cpu, BookOpenText, Flame, Tv,
  ClipboardList, ShoppingCart, Lightbulb, Droplets, Diamond,
  Search, Filter, CheckCircle2, Clock, PlayCircle, Calendar, Layers
} from 'lucide-react';
import { Exam, SystemConfig, UserAccount, Assignment } from './types';
import { getSystemConfig, saveSystemConfig, getExams, saveExams, getUsers, saveUsers, getAssignments } from './data';
import LoginScreen from './components/LoginScreen';
import ExamDetail from './components/ExamDetail';
import AdminPanel from './components/AdminPanel';
import ExamRoom from './components/ExamRoom';
import { recordAccessLog } from './tracker';
import LiteraryClub from './components/LiteraryClub';
import GradeStudyHub from './components/GradeStudyHub';
import PerformanceAnalysis from './components/PerformanceAnalysis';
import CoLearningForum from './components/CoLearningForum';
import ConferenceHall from './components/ConferenceHall';
import AssignmentsView from './components/AssignmentsView';
import StudentShop from './components/StudentShop';
import MicroLessonsView from './components/MicroLessonsView';
import AttendanceManager from './components/AttendanceManager';
import ExamCountdown, { parseDateStringToGregorian } from './components/ExamCountdown';
import AndroidAppHub from './components/AndroidAppHub';
import { Smartphone, Menu, X, MoreHorizontal, HelpCircle as QuestionIcon, PlusCircle, CheckSquare } from 'lucide-react';
import { useOnlineStatus } from './hooks/useOnlineStatus';


const THEMES = {
  'standard': {
    id: 'standard',
    name: '📖 تم استاندارد (خوانایی بالا)',
    bg: 'bg-white text-gray-900',
    navBg: 'bg-white border-b border-gray-200 shadow-sm',
    primary: 'bg-indigo-700 hover:bg-indigo-800 text-white',
    textPrimary: 'text-gray-950',
    textSecondary: 'text-gray-700',
    banner: 'bg-gray-900 text-white',
    accent: 'text-indigo-700',
    accentBg: 'bg-gray-100 text-gray-900',
    cardBorder: 'border-gray-300 hover:border-gray-400',
    cardBg: 'bg-white',
    indicator: 'bg-gray-100 text-gray-800 border border-gray-300',
    tabActive: 'bg-indigo-100 text-indigo-900 border-b-2 border-indigo-700',
  },
  'dark': {
    id: 'dark',
    name: '🌙 تم تاریک آرامش',
    bg: 'from-[#0a0f1d] via-[#111827] to-[#030712] text-slate-100',
    navBg: 'bg-slate-900/95 border-slate-800/80 shadow-md text-white',
    primary: 'bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-black',
    textPrimary: 'text-slate-100',
    textSecondary: 'text-slate-400',
    banner: 'from-[#030712] via-slate-900 to-[#1e1b4b] border border-cyan-500/15 shadow-[0_0_20px_rgba(6,182,212,0.1)] text-white',
    accent: 'text-cyan-400',
    accentBg: 'bg-cyan-950/40 border-cyan-900 text-cyan-300',
    cardBorder: 'border-slate-800 hover:border-cyan-500/35',
    cardBg: 'bg-slate-900/90 backdrop-blur-md text-white',
    indicator: 'bg-slate-850 text-cyan-400 border border-slate-800',
    tabActive: 'bg-slate-800 text-cyan-300 shadow-xs',
  },
  'royal-indigo': {
    id: 'royal-indigo',
    name: '👑 سلطنتی ملوکانه (مجلل)',
    bg: 'from-[#170e28] via-[#21123f] to-[#0c0617] text-amber-100 font-serif',
    navBg: 'bg-[#21113f]/95 border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.15)] text-yellow-100',
    primary: 'bg-amber-500 hover:bg-amber-600 border border-amber-300 text-black font-extrabold shadow-[0_3px_12px_rgba(245,158,11,0.2)]',
    textPrimary: 'text-amber-100',
    textSecondary: 'text-purple-300',
    banner: 'from-[#3e185f] via-amber-900 to-[#19082f] text-yellow-250 border-2 border-amber-400 rounded-3xl p-5',
    accent: 'text-amber-400 font-bold',
    accentBg: 'bg-amber-950/60 border border-amber-500/30 text-amber-200',
    cardBorder: 'border-amber-400/20 hover:border-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.05)] bg-[#1d0e34]',
    cardBg: 'bg-[#180b2a]/95 backdrop-blur-md rounded-3xl border border-amber-500/30 text-white',
    indicator: 'bg-amber-950 text-amber-300 border border-amber-500/35',
    tabActive: 'bg-amber-500 text-black font-extrabold shadow-sm',
  },
  'emerald-oasis': {
    id: 'emerald-oasis',
    name: '🌿 زمردین بیابانی (ماتریکس)',
    bg: 'from-[#041a0b] via-[#082a13] to-[#010904] text-emerald-200 font-mono',
    navBg: 'bg-[#082613]/95 border-emerald-400 shadow-[0_0_15px_rgba(52,211,153,0.1)] text-emerald-100',
    primary: 'bg-emerald-500 hover:bg-emerald-650 text-slate-950 font-black shadow-[0_3px_12px_rgba(52,211,153,0.25)]',
    textPrimary: 'text-emerald-110',
    textSecondary: 'text-emerald-400',
    banner: 'from-[#041d0c] via-emerald-900 to-[#010b05] text-emerald-200 border border-emerald-400 rounded-3xl p-5',
    accent: 'text-emerald-400 font-extrabold',
    accentBg: 'bg-emerald-950/70 border border-emerald-800 text-emerald-250',
    cardBorder: 'border-emerald-500/20 hover:border-emerald-450 bg-[#06200f]/95',
    cardBg: 'bg-[#06200f]/95 border border-emerald-500/20 text-emerald-100',
    indicator: 'bg-emerald-950 text-emerald-300 border border-emerald-800/60',
    tabActive: 'bg-emerald-400 text-slate-950 font-black',
  },
  'cyber-berry': {
    id: 'cyber-berry',
    name: '🌸 تمشک صورتی (سایبر)',
    bg: 'from-[#220211] via-[#350119] to-[#0b0006] text-pink-200 font-sans tracking-wide',
    navBg: 'bg-[#37031c]/95 border-pink-400 shadow-md text-pink-100',
    primary: 'bg-pink-500 hover:bg-pink-600 text-white font-black shadow-[0_3px_12px_rgba(236,72,153,0.25)]',
    textPrimary: 'text-pink-100',
    textSecondary: 'text-pink-400',
    banner: 'from-[#1c010c] via-purple-900 to-[#2c0114] text-pink-250 border border-pink-400 rounded-3xl p-5',
    accent: 'text-pink-400 font-extrabold',
    accentBg: 'bg-pink-950/60 border border-pink-800 text-pink-200',
    cardBorder: 'border-pink-500/20 hover:border-pink-400/80 bg-[#1b010d]/95',
    cardBg: 'bg-[#1b010d]/95 border border-pink-500/25 text-white',
    indicator: 'bg-pink-950 text-pink-400 border border-pink-800',
    tabActive: 'bg-pink-500 text-white font-black',
  },
  'galactic-obsidian': {
    id: 'galactic-obsidian',
    name: '🌌 کیهان تاریک',
    bg: 'from-gray-950 via-slate-900 to-black text-white',
    navBg: 'bg-slate-950/90 border-slate-800 text-white',
    primary: 'bg-cyan-600 hover:bg-cyan-700 text-white',
    textPrimary: 'text-gray-100',
    textSecondary: 'text-gray-400',
    banner: 'from-[#030712] via-slate-900 to-[#1e1b4b] border border-cyan-500/20 shadow-[0_0_20px_rgba(6,182,212,0.15)] text-white',
    accent: 'text-cyan-400',
    accentBg: 'bg-cyan-950/50 border-cyan-900 text-cyan-400',
    cardBorder: 'border-slate-800 hover:border-cyan-500/50',
    cardBg: 'bg-slate-950/80',
    indicator: 'bg-slate-900 text-cyan-400 border border-slate-800',
    tabActive: 'bg-slate-800 text-cyan-300 shadow-xs',
  },
  'crystal-dawn': {
    id: 'crystal-dawn',
    name: '✨💎 تم روشن سپیده‌دم کریستال (سه‌بعدی)',
    bg: 'from-[#fdfbf7] via-[#fffefc] to-[#fcfaf4] text-slate-800',
    navBg: 'bg-[#fdfbf7]/80 border-amber-300/40 shadow-[0_4px_30px_rgba(212,175,55,0.1)] backdrop-blur-md',
    primary: 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-900 font-extrabold shadow-sm border border-amber-400',
    textPrimary: 'text-amber-950 font-black',
    textSecondary: 'text-slate-500',
    banner: 'from-[#fdfbf7] via-[#fffdf9] to-[#fdfbf7] border-2 border-amber-400/40 text-slate-800 rounded-3xl p-5 shadow-lg',
    accent: 'text-amber-600 font-extrabold',
    accentBg: 'bg-amber-550/15 border border-amber-300 text-amber-900',
    cardBorder: 'border-amber-400/30 hover:border-amber-400 shadow-[0_8px_32px_0_rgba(214,175,55,0.15)]',
    cardBg: 'glass-panel-crystal text-slate-900',
    indicator: 'bg-amber-100 text-amber-850 border border-amber-300',
    tabActive: 'bg-amber-500 text-slate-950 font-extrabold shadow-xs',
  },
  'diamond-night': {
    id: 'diamond-night',
    name: '🌌💎 تم تاریک شب الماس (نئون سه‌بعدی)',
    bg: 'from-[#080710] via-[#0f0e20] to-[#040409] text-white',
    navBg: 'bg-[#0e0d1d]/85 border-[#00E5FF]/40 shadow-[0_0_25px_rgba(0,229,255,0.15)] text-[#ebebff]',
    primary: 'bg-gradient-to-r from-[#00E5FF] to-[#FF007A] hover:opacity-90 text-white font-black shadow-[0_0_15px_rgba(0,229,255,0.4)] border-none',
    textPrimary: 'text-white font-bold',
    textSecondary: 'text-[#b0b1cc]',
    banner: 'from-[#0a0918] via-[#100f26] to-[#0a0918] border-2 border-[#FF007A]/50 text-white rounded-3xl shadow-[0_0_20px_rgba(255,0,122,0.15)]',
    accent: 'text-[#00E5FF] font-black',
    accentBg: 'bg-[#00E5FF]/10 border border-[#00E5FF]/30 text-[#00E5FF]',
    cardBorder: 'border-[#00E5FF]/20 hover:border-[#FF007A]/40 text-white',
    cardBg: 'glass-panel-diamond text-[#ebebff]',
    indicator: 'bg-black/40 text-[#00E5FF] border border-[#FF007A]/30',
    tabActive: 'bg-gradient-to-r from-[#00E5FF] to-[#FF007A] text-white font-black',
  }
};

type ThemeKeyType = keyof typeof THEMES;

function getUserThemeKey(user: any): ThemeKeyType {
  if (user && user.id) {
    const saved = localStorage.getItem(`portal_current_theme_key_${user.id}`);
    if (saved && THEMES[saved as ThemeKeyType]) return saved as ThemeKeyType;
  }
  const globalSaved = localStorage.getItem('portal_current_theme_key');
  if (globalSaved && THEMES[globalSaved as ThemeKeyType]) return globalSaved as ThemeKeyType;
  return 'standard';
}

export default function App() {
  const isOnline = useOnlineStatus();
  const [config, setConfig] = useState<SystemConfig>(getSystemConfig());
  const [exams, setExams] = useState<Exam[]>(getExams());
  const [users, setUsers] = useState<UserAccount[]>(getUsers());
  const [assignments, setAssignments] = useState<Assignment[]>(getAssignments());
  
  // Track logged-in physical user state with Query Param, UserAgent & LocalStorage auto-login support
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const userCode = params.get('userCode');
      const autoLoginParam = params.get('autoLogin') === 'true';
      if (userCode) {
        const allUsers = getUsers();
        const matched = allUsers.find(u => u.username === userCode.trim());
        if (matched) {
          localStorage.setItem('current_school_user', JSON.stringify(matched));
          localStorage.setItem('sepehr_platform_android', 'true');
          return matched;
        }
      }
    }
    const stored = localStorage.getItem('current_school_user');
    return stored ? JSON.parse(stored) : null;
  });

  const [isMobile, setIsMobile] = useState<boolean>(() => {
    return typeof window !== 'undefined' ? window.innerWidth < 1024 : false;
  });

  const [isAndroidApp, setIsAndroidApp] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const ua = navigator.userAgent || '';
    const params = new URLSearchParams(window.location.search);
    const isApp = ua.includes('SepehrAndroidApp') || params.get('platform') === 'android' || params.get('appMode') === 'true' || localStorage.getItem('sepehr_platform_android') === 'true';
    if (isApp) {
      localStorage.setItem('sepehr_platform_android', 'true');
    }
    return isApp;
  });

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const [isMobileMoreOpen, setIsMobileMoreOpen] = useState(false);

  // Track current active theme choice
  const [themeKey, setThemeKey] = useState<ThemeKeyType>(() => {
    return getUserThemeKey(currentUser);
  });

  // Sync theme whenever currentUser updates
  useEffect(() => {
    setThemeKey(getUserThemeKey(currentUser));
  }, [currentUser]);

  const handleChangeTheme = (k: ThemeKeyType) => {
    setThemeKey(k);
    if (currentUser) {
      localStorage.setItem(`portal_current_theme_key_${currentUser.id}`, k);
      localStorage.setItem('portal_current_theme_key', k);
      // As requested: changing theme forces a logout to refresh workspace session
      handleLogout();
    } else {
      localStorage.setItem('portal_current_theme_key', k);
    }
  };

  // Helper: Detect if a given deadline string is within the next 24 hours
  const isDeadlineWithin24Hours = (dateStr?: string): boolean => {
    if (!dateStr) return false;
    try {
      if (dateStr.includes('/')) {
        const parts = dateStr.trim().split(/[\s-]+/)[0].split('/');
        if (parts.length === 3) {
          const pYear = parseInt(parts[0], 10);
          const pMonth = parseInt(parts[1], 10);
          const pDay = parseInt(parts[2], 10);
          if (pYear > 1300 && pYear < 1500) {
            const nowFa = new Intl.DateTimeFormat('fa-IR-u-nu-latn', { year: 'numeric', month: 'numeric', day: 'numeric' }).format(new Date());
            const nowParts = nowFa.split('/').map(p => parseInt(p, 10));
            if (nowParts.length === 3) {
              const dayDiff = (pYear - nowParts[0]) * 365 + (pMonth - nowParts[1]) * 30 + (pDay - nowParts[2]);
              return dayDiff >= 0 && dayDiff <= 1;
            }
          }
        }
      }
      const d = new Date(dateStr);
      if (!isNaN(d.getTime())) {
        const now = Date.now();
        const diffMs = d.getTime() - now;
        const hours = diffMs / (1000 * 60 * 60);
        return hours >= 0 && hours <= 24;
      }
    } catch (e) {
      return false;
    }
    return false;
  };

  // Get all active themes (default + custom)
  const getCombinedThemesList = () => {
    const customList = config.customThemes || [];
    const themesAcc = { ...THEMES } as any;
    customList.forEach((theme: any) => {
      if (theme && theme.id) {
        themesAcc[theme.id] = theme;
      }
    });
    return themesAcc;
  };

  const combinedThemes = getCombinedThemesList();
  const activeTheme = combinedThemes[themeKey] || combinedThemes['light'];

  const [selectedExamId, setSelectedExamId] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<'exams' | 'analysis' | 'study-hub' | 'micro' | 'shop' | 'literary' | 'forum' | 'assignments' | 'settings' | 'conference' | 'attendance' | 'android-hub'>('exams');

  const [studentExamSearch, setStudentExamSearch] = useState<string>('');
  const [studentExamFilter, setStudentExamFilter] = useState<'all' | 'in_progress' | 'upcoming' | 'completed'>('all');

  const [studentProfileName, setStudentProfileName] = useState('');
  const [studentProfilePasscode, setStudentProfilePasscode] = useState('');
  const [studentProfileSuccess, setStudentProfileSuccess] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setStudentProfileName(currentUser.name);
      setStudentProfilePasscode(currentUser.username);
    }
  }, [currentUser]);

  const handleUpdateCurrentUser = (updatedUser: UserAccount) => {
    setCurrentUser(updatedUser);
    localStorage.setItem('current_school_user', JSON.stringify(updatedUser));
    const nextUsers = users.map(u => u.id === updatedUser.id ? updatedUser : u);
    setUsers(nextUsers);
    saveUsers(nextUsers);
  };

  const handleSaveStudentProfile = () => {
    if (!currentUser || !studentProfileName.trim() || !studentProfilePasscode.trim()) return;
    
    const cleanPass = studentProfilePasscode.trim();
    if (currentUser.role === 'student') {
      const isPureDigits = /^\d+$/.test(cleanPass);
      if (!isPureDigits) {
        alert('خطا: رمز عبور باید کلا حاوی اعداد انگلیسی باشد.');
        return;
      }

      const numCode = parseInt(cleanPass, 10);
      const minLimit = config.allowedPasscodeMin ?? 1000;
      const maxLimit = config.allowedPasscodeMax ?? 9999;

      if (numCode < minLimit || numCode > maxLimit) {
        alert(`خطا: رمز عبور انتخابی شما خارج از محدوده عددی مجاز دپارتمان آموزشگاه است [از ${minLimit} تا ${maxLimit}]`);
        return;
      }

      if (cleanPass.length < 6) {
        alert(`خطا: طبق قوانین پرتال صفی، فیلد رمز عبور شریف شما باید حداقل شامل ۶ رقم باشد (طول فعلی: ${cleanPass.length} رقم).`);
        return;
      }

      const isDuplicate = users.some(u => u.id !== currentUser.id && u.username === cleanPass);
      if (isDuplicate) {
        alert('خطا: این رمز عبور یا کد فعال‌سازی شریف قبلاً توسط محصل ثبت‌نام شده دیگری در سرور رزرو شده است. از کدی یکتا استفاده نمایید.');
        return;
      }
    }

    const history = currentUser.passwordHistory || [];
    const isPassChanged = currentUser.username !== studentProfilePasscode;
    const updatedHistory = isPassChanged 
      ? [...history, { timestamp: new Date().toLocaleDateString('fa-IR') + ' - ' + new Date().toLocaleTimeString('fa-IR'), oldVal: currentUser.username, newVal: studentProfilePasscode }]
      : history;

    const updatedUser: UserAccount = {
      ...currentUser,
      name: studentProfileName,
      username: studentProfilePasscode,
      passwordHistory: updatedHistory
    };

    handleUpdateCurrentUser(updatedUser);
    setStudentProfileSuccess(true);
    recordAccessLog(
      updatedUser.name,
      updatedUser.role,
      'password_changed',
      `به‌روزرسانی موفق اطلاعات کاربری توسط دانش‌آموز (تغییر نام یا گذرواژه به رمز منسجم جدید)`
    );
    setTimeout(() => setStudentProfileSuccess(false), 4000);
  };

  // Sync state modifications
  useEffect(() => {
    saveSystemConfig(config);
  }, [config]);

  useEffect(() => {
    saveExams(exams);
  }, [exams]);

  useEffect(() => {
    saveUsers(users);
  }, [users]);

  // Track initial anonymous visit
  useEffect(() => {
    if (!currentUser) {
      recordAccessLog('کاربر ناشناس', 'anonymous', 'initial_visit', 'بازدید ویترین بیرونی پورتال مدرسه');
    }
  }, [currentUser]);

  // Handle Dispatch event bridge from AdminPanel to view full grading detail of an exam
  useEffect(() => {
    const handleOpenExamGrading = (e: Event) => {
      const examId = (e as CustomEvent).detail;
      setSelectedExamId(examId);
    };
    window.addEventListener('open-exam-grading', handleOpenExamGrading);
    return () => {
      window.removeEventListener('open-exam-grading', handleOpenExamGrading);
    };
  }, []);

  // Handle Login success
  const handleLoginSuccess = (user: UserAccount) => {
    setCurrentUser(user);
    localStorage.setItem('current_school_user', JSON.stringify(user));
    recordAccessLog(user.name, user.role, 'login', `ورود موفقیت‌آمیز به کلوب کاربریِ نقش ${user.role}`);
  };

  // Sign out
  const handleLogout = () => {
    if (currentUser) {
      recordAccessLog(currentUser.name, currentUser.role, 'logout', 'خروج آگاهانه از پرتال همگام');
    }
    setCurrentUser(null);
    localStorage.removeItem('current_school_user');
    setSelectedExamId(null);
  };

  const handleUpdateConfig = (newConfig: SystemConfig) => {
    setConfig(newConfig);
  };

  const handleAddExamByTeacher = (newExam: Exam) => {
    const updated = [newExam, ...exams];
    setExams(updated);
    saveExams(updated);
  };

  const handleDeleteExamByTeacher = (examId: string) => {
    const updated = exams.filter(e => e.id !== examId);
    setExams(updated);
    saveExams(updated);
  };

  const handleUpdateExamByTeacher = (updatedExam: Exam) => {
    const updated = exams.map(e => e.id === updatedExam.id ? updatedExam : e);
    setExams(updated);
    saveExams(updated);
  };

  // Guard routing if user has not entered his passcode
  if (currentUser === null) {
    return (
      <LoginScreen 
        config={config} 
        users={users}
        onLogin={handleLoginSuccess} 
        onRegisterStudent={(passcode, fullName, grade) => {
          const newStudent: UserAccount = {
            id: `student-${Date.now()}`,
            username: passcode,
            name: fullName,
            role: 'student',
            grade: grade,
            passwordHistory: []
          };
          const nextUsers = [...users, newStudent];
          setUsers(nextUsers);
          saveUsers(nextUsers);
          return newStudent;
        }}
      />
    );
  }

  // Active exam selected details
  const activeExam = exams.find(e => e.id === selectedExamId);

  // 1. RENDER K-12 INTERACTIVE STUDENT VIEWS
  if (currentUser.role === 'student') {
    const activeExam = exams.find(e => e.id === selectedExamId);
    
    // If student is currently taking an exam
    if (activeExam) {
      return (
        <div className="min-h-screen bg-slate-50">
          <ExamRoom
            exam={activeExam}
            currentUser={currentUser}
            onBack={() => setSelectedExamId(null)}
            onSubmitExam={(updated) => {
              const nextExams = exams.map(e => e.id === updated.id ? updated : e);
              setExams(nextExams);
              saveExams(nextExams);
              setSelectedExamId(null);
            }}
          />
        </div>
      );
    }

    // Filter exams assigned to specifically matched student grade level (7,8,9)
    const assignedExams = exams.filter(e => e.targetGrade === currentUser.grade);

    // Assignment badge count
    const pendingAssignmentsCount = assignments.filter(a => 
      a.targetGrade === currentUser.grade && !a.submissions?.some(s => s.studentId === currentUser.id)
    ).length;

    return (
      <div className={`min-h-screen bg-gradient-to-b ${activeTheme.bg} transition-all duration-500 relative ${isMobile ? 'pb-24' : ''}`} dir="rtl">
        
        {currentUser && (currentUser.activeThemeId === 'theme_dark_rain' || currentUser.activeEffectId === 'eff_rain') && (
          <div className="fixed inset-0 pointer-events-none z-0 bg-slate-900/60 overflow-hidden mix-blend-multiply">
            <div className="absolute top-0 w-full flex justify-around opacity-60">
              <div className="w-0.5 h-16 bg-blue-200 animate-pulse delay-75"></div>
              <div className="w-0.5 h-32 bg-blue-200 animate-pulse delay-150"></div>
              <div className="w-0.5 h-12 bg-blue-200 animate-pulse delay-300"></div>
              <div className="w-0.5 h-24 bg-blue-200 animate-pulse delay-100"></div>
              <div className="w-0.5 h-10 bg-blue-200 animate-pulse delay-200"></div>
            </div>
            {/* droplet particles */}
            {Array.from({length: 30}).map((_,i) => (
              <div key={i} className="absolute w-1 h-3 rounded-full bg-blue-300 opacity-40" style={{top: `${Math.random()*100}%`, left: `${Math.random()*100}%`, animation: `pulse ${1+Math.random()}s infinite`, animationDelay: `${Math.random()*2}s`}}></div>
            ))}
          </div>
        )}

        {currentUser && currentUser.activeEffectId === 'eff_snow' && (
          <div className="fixed inset-0 pointer-events-none z-0 bg-slate-100/10 overflow-hidden">
            {Array.from({length: 40}).map((_,i) => (
              <div key={i} className="absolute w-2 h-2 rounded-full bg-white opacity-80 animate-pulse shadow-[0_0_8px_rgba(255,255,255,0.8)]" style={{top: `${Math.random()*100}%`, left: `${Math.random()*100}%`, animationDuration: `${2+Math.random()*2}s`, animationDelay: `${Math.random()}s`}}></div>
            ))}
          </div>
        )}

        {currentUser && (currentUser.activeThemeId === 'theme_cosmic_space' || currentUser.activeEffectId === 'eff_cosmic') && (
          <div className="fixed inset-0 pointer-events-none z-0 bg-[#020014]/80 overflow-hidden mix-blend-multiply">
            <div className="absolute inset-0 bg-gradient-to-t from-[#020014] via-[#0b0c26]/50 to-[#1a1c49]/50"></div>
            <div className="absolute w-96 h-96 -top-20 -left-20 bg-purple-900/40 rounded-full blur-[100px]"></div>
            <div className="absolute w-96 h-96 top-40 -right-20 bg-indigo-900/40 rounded-full blur-[100px]"></div>
            {Array.from({length: 40}).map((_,i) => (
              <div key={i} className={`absolute rounded-full animate-pulse ${i%3===0?'bg-indigo-300 w-1.5 h-1.5 shadow-[0_0_10px_#818cf8]':'bg-white w-1 h-1'}`} style={{top: `${Math.random()*100}%`, left: `${Math.random()*100}%`, animationDuration: `${1+Math.random()*2}s`, animationDelay: `${Math.random()}s`}}></div>
            ))}
          </div>
        )}

        {/* ✨💎 3D Crystal Dawn Animated Particle Layer */}
        {themeKey === 'crystal-dawn' && (
          <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-gradient-to-tr from-[#fdfbf7] via-[#fffefc] to-[#faf8f2]">
            <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-amber-200/15 rounded-full blur-3xl animate-float-slow" />
            <div className="absolute bottom-1/3 right-1/4 w-96 h-96 bg-pink-100/20 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '10s' }} />
            {Array.from({ length: 15 }).map((_, i) => (
              <div 
                key={i} 
                className="absolute w-2.5 h-2.5 rounded-full bg-amber-400 opacity-60 shadow-[0_0_8px_rgba(212,175,55,0.7)] animate-bounce"
                style={{ 
                  top: `${Math.random() * 100}%`, 
                  left: `${Math.random() * 100}%`, 
                  animationDuration: `${3 + Math.random() * 4}s`,
                  animationDelay: `${Math.random() * 2}s`
                }} 
              />
            ))}
          </div>
        )}

        {/* 🌌💎 3D Diamond Night Neon Particle Layer */}
        {themeKey === 'diamond-night' && (
          <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-gradient-to-b from-[#080710] via-[#0e0d1d] to-[#040409]">
            <div className="absolute -top-10 -left-10 w-96 h-96 bg-[#00E5FF]/10 rounded-full blur-[120px] animate-pulse" style={{ animationDuration: '8s' }} />
            <div className="absolute -bottom-20 -right-10 w-96 h-96 bg-[#FF007A]/10 rounded-full blur-[120px] animate-pulse" style={{ animationDuration: '12s' }} />
            {Array.from({ length: 30 }).map((_, i) => {
              const isCyan = i % 2 === 0;
              return (
                <div 
                  key={i} 
                  className={`absolute rounded-full animate-pulse ${isCyan ? 'bg-[#00E5FF] shadow-[0_0_12px_rgba(0,229,255,0.8)]' : 'bg-[#FF007A] shadow-[0_0_12px_rgba(255,0,122,0.8)]'}`}
                  style={{ 
                    width: `${2 + Math.random() * 3}px`,
                    height: `${2 + Math.random() * 3}px`,
                    top: `${Math.random() * 100}%`, 
                    left: `${Math.random() * 100}%`, 
                    animationDuration: `${1 + Math.random() * 3}s`,
                    animationDelay: `${Math.random() * 2}s`
                  }} 
                />
              );
            })}
          </div>
        )}

        {/* Responsive Dual-Mode Navigation (Desktop Standard Top Bar vs Mobile App Bottom Dock & Simple Top Header) */}
        {!isMobile ? (
          /* 🖥️ Desktop Navigation panel */
          <nav className={`${activeTheme.navBg} backdrop-blur-md border-b sticky top-0 z-30 transition-all duration-500 relative`}>
            <div className="max-w-6xl mx-auto px-4 md:px-6 py-3.5 flex flex-col md:flex-row gap-4 items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className={`p-2.5 rounded-2xl ${activeTheme.primary}`}>
                  <GraduationCap className="w-5.5 h-5.5" />
                </div>
                <div>
                  <h2 className="text-sm font-black tracking-tight">پرتال آزمون و ارزیابی محصلین</h2>
                  <p className="text-[9.5px] opacity-70 font-sans font-black">خوش آمدید، کلاس پایه {currentUser.grade} متوسطه اول</p>
                </div>
              </div>

              {/* View Switchers */}
              <div className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded-2xl border">
                <button
                  onClick={() => setCurrentView('exams')}
                  className={`px-3 py-1.5 text-[10.5px] font-black rounded-xl transition-all cursor-pointer ${
                    currentView === 'exams' ? activeTheme.tabActive : 'text-gray-500 hover:text-gray-900'
                  }`}
                >
                  کتابچه آزمون‌ها
                </button>
                <button
                  onClick={() => setCurrentView('analysis')}
                  className={`px-3 py-1.5 text-[10.5px] font-black rounded-xl transition-all cursor-pointer ${
                    currentView === 'analysis' ? activeTheme.tabActive : 'text-gray-500 hover:text-gray-900'
                  }`}
                >
                  کارنامه و رفع اشکال
                </button>
                <button
                  onClick={() => setCurrentView('study-hub')}
                  className={`px-3 py-1.5 text-[10.5px] font-black rounded-xl transition-all cursor-pointer ${
                    currentView === 'study-hub' ? activeTheme.tabActive : 'text-gray-500 hover:text-gray-900'
                  }`}
                >
                  پایگاه فرمول و درسنامه
                </button>
                <button
                  onClick={() => setCurrentView('literary')}
                  className={`px-3 py-1.5 text-[10.5px] font-black rounded-xl transition-all cursor-pointer ${
                    currentView === 'literary' ? activeTheme.tabActive : 'text-gray-500 hover:text-gray-900'
                  }`}
                >
                  <Sparkle className="w-3 h-3 text-amber-500 inline mr-1 animate-pulse" />
                  کارگاه لغت (۷-۸-۹)
                </button>
                <button
                  onClick={() => setCurrentView('forum')}
                  className={`px-3 py-1.5 text-[10.5px] font-black rounded-xl transition-all cursor-pointer ${
                    currentView === 'forum' ? activeTheme.tabActive : 'text-gray-500 hover:text-gray-900'
                  }`}
                >
                  <Flame className="w-3.5 h-3.5 text-orange-555 inline mr-1 animate-pulse" />
                  تالار گفتگو و امتیاز (+Munta)
                </button>
                <button
                  onClick={() => setCurrentView('conference')}
                  className={`px-3 py-1.5 text-[10.5px] font-black rounded-xl transition-all cursor-pointer ${
                    currentView === 'conference' ? activeTheme.tabActive : 'text-gray-500 hover:text-gray-900'
                  }`}
                >
                  <Tv className="w-3.5 h-3.5 text-cyan-600 inline mr-1 animate-pulse" />
                  سالن همایش و اخبار
                </button>
                
                {(config.enableAssignments !== false) && (
                  <button
                    onClick={() => setCurrentView('assignments')}
                    className={`px-3 py-1.5 text-[10.5px] font-black rounded-xl transition-all cursor-pointer relative ${
                      currentView === 'assignments' ? activeTheme.tabActive : 'text-teal-605 hover:text-teal-900 font-extrabold'
                    }`}
                  >
                    {pendingAssignmentsCount > 0 && (
                      <span className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center animate-pulse">
                        {pendingAssignmentsCount}
                      </span>
                    )}
                    <ClipboardList className="w-3.5 h-3.5 inline mr-1" />
                    دفترچه تکالیف برخط
                  </button>
                )}

                <button
                  onClick={() => setCurrentView('micro')}
                  className={`px-3 py-1.5 text-[10.5px] font-black rounded-xl transition-all cursor-pointer ${
                    currentView === 'micro' ? activeTheme.tabActive : 'text-emerald-600 hover:text-emerald-900'
                  }`}
                >
                  <Lightbulb className="w-3.5 h-3.5 inline mr-1" />
                  درسنامه‌ها و چالش (مسابقه علمی)
                </button>

                <button
                  onClick={() => setCurrentView('attendance')}
                  className={`px-3 py-1.5 text-[10.5px] font-black rounded-xl transition-all cursor-pointer ${
                    currentView === 'attendance' ? activeTheme.tabActive : 'text-slate-600 hover:text-slate-900 font-extrabold'
                  }`}
                  title="سامانه حضور و غیاب آزمون‌ها"
                >
                  📝 حضور و غیاب
                </button>

                <button
                  onClick={() => setCurrentView('android-hub')}
                  className={`px-3 py-1.5 text-[10.5px] font-black rounded-xl transition-all cursor-pointer ${
                    currentView === 'android-hub' ? activeTheme.tabActive : 'text-amber-600 hover:text-amber-800 font-extrabold'
                  }`}
                  title="اتصال به اپلیکیشن اندروید"
                >
                  <Smartphone className="w-3.5 h-3.5 inline mr-1 animate-pulse" />
                  اتصال به اندروید
                </button>

                <button
                  onClick={() => setCurrentView('settings')}
                  className={`px-3 py-1.5 text-[10.5px] font-black rounded-xl transition-all cursor-pointer ${
                    currentView === 'settings' ? activeTheme.tabActive : 'text-gray-500 hover:text-gray-900'
                  }`}
                >
                  تنظیمات کاربری
                </button>
              </div>

              {/* Premium Theme Selector and profile status */}
              <div className="flex items-center gap-2.5 flex-wrap">
                
                {/* Theme selection dropdown */}
                <div className="flex items-center bg-white/70 border px-3 py-1 rounded-xl gap-1.5 shadow-2xs">
                  <Palette className="w-3.5 h-3.5 text-gray-400" />
                  <select 
                    value={themeKey} 
                    onChange={(e) => {
                      const k = e.target.value as any;
                      handleChangeTheme(k);
                    }}
                    className="bg-transparent text-[10.5px] font-bold text-gray-750 focus:outline-hidden cursor-pointer"
                  >
                    <option value="standard">📖 تم استاندارد (خوانایی بالا)</option>
                    <option value="dark">🌙 تم تاریک آرامش</option>
                    <option value="royal-indigo">👑 تم لاجوردی سلطنتی</option>
                    <option value="emerald-oasis">🌿 تم سبز زمردین</option>
                    <option value="cyber-berry">🌸 تم صورتی دیجیتال</option>
                    <option value="galactic-obsidian">🌌 تم کیهان تاریک</option>
                    <option value="crystal-dawn">✨💎 تم ۳بعدی سپیده‌دم کریستال</option>
                    <option value="diamond-night">🌌💎 تم ۳بعدی شب الماس نئونی</option>
                  </select>
                </div>

                <span className="text-[10px] bg-white/80 border px-3 py-1.5 rounded-xl text-gray-700 font-bold hidden lg:flex items-center gap-1.5">
                  پرونده: <strong>{currentUser.name}</strong>
                  {currentUser.purchasedItems?.includes('badge_pro') && <span className="text-xl leading-none -mt-1">👑</span>}
                </span>

                <button
                  onClick={handleLogout}
                  className="p-2.5 bg-rose-50 hover:bg-rose-100 text-rose-500 rounded-xl transition-all border border-rose-150 cursor-pointer"
                  title="خروج از حساب دانش‌آموز"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </nav>
        ) : (
          /* 📱 Mobile Optimized Top Header */
          <nav className={`${activeTheme.navBg} backdrop-blur-md border-b sticky top-0 z-30 transition-all duration-500 relative px-4 py-3 flex items-center justify-between`}>
            <div className="flex items-center gap-2">
              <div className={`p-2 rounded-xl ${activeTheme.primary}`}>
                {isAndroidApp ? <Smartphone className="w-4.5 h-4.5 text-indigo-100 animate-pulse" /> : <GraduationCap className="w-4.5 h-4.5 text-white" />}
              </div>
              <div className="text-right">
                <div className="flex items-center gap-1.5">
                  <h2 className="text-xs font-black text-gray-900 dark:text-white leading-tight">پرتال اندروید سپهر</h2>
                  <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800/80 px-2 py-0.5 rounded-full select-none" title={isOnline ? "سرور متصل" : "آفلاین"}>
                    <span className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-emerald-500 shadow-[0_0_6px_#10b981] animate-pulse' : 'bg-rose-500 shadow-[0_0_6px_#f43f5e]'}`} />
                    <span className="text-[7.5px] font-black text-gray-550 dark:text-gray-400">{isOnline ? 'برخط' : 'قطع'}</span>
                  </div>
                </div>
                <span className="text-[8.5px] text-gray-550 block leading-none font-sans font-medium mt-0.5">پایه {currentUser.grade}ام متوسطه</span>
              </div>
            </div>

            {/* Micro Points display for user */}
            <div className="flex items-center gap-2">
              <span className="text-[9.5px] bg-amber-500/10 text-amber-600 font-black border border-amber-500/20 px-2.5 py-1.5 rounded-xl flex items-center gap-1 transition-all">
                <span>🪙</span>
                <span>{currentUser.points || 0} تندیس</span>
              </span>
              
              {/* Theme selection icon trigger */}
              <select 
                value={themeKey} 
                onChange={(e) => handleChangeTheme(e.target.value as any)}
                className="bg-slate-100/80 dark:bg-slate-800 border border-slate-205 dark:border-slate-700 rounded-lg text-[9px] font-bold py-1 px-1.5 focus:outline-hidden cursor-pointer"
              >
                <option value="standard">📖 تم روشن</option>
                <option value="dark">🌙 تم تاریک</option>
                <option value="royal-indigo">👑 تم سلطنتی</option>
                <option value="emerald-oasis">🌿 سبز زمردین</option>
                <option value="cyber-berry">🌸 صورتی</option>
                <option value="galactic-obsidian">🌌 کیهانی</option>
                <option value="crystal-dawn">✨ سپیده‌دم</option>
                <option value="diamond-night">💎 نئون شب</option>
              </select>
            </div>
          </nav>
        )}

        {/* Content body based on selections */}
        <div className="max-w-6xl mx-auto px-4 md:px-6 py-8">
          <AnimatePresence mode="wait">
            
            {/* 1. LITERARY CLUB VIEW */}
            {currentView === 'literary' && (
              <motion.div
                key="literary-club-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
              >
                <LiteraryClub />
              </motion.div>
            )}

            {/* 1.1 CO-LEARNING COMMUNITY FORUM VIEW */}
            {currentView === 'forum' && (
              <motion.div
                key="co-learning-forum-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
              >
                <CoLearningForum currentUser={currentUser} />
              </motion.div>
            )}

            {/* 2. GRADE-SPECIFIC STUDY GUIDE PORTAL */}
            {currentView === 'study-hub' && (
              <motion.div
                key="study-hub-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
              >
                <GradeStudyHub currentUser={currentUser} exams={exams} />
              </motion.div>
            )}

            {/* 3. PERFORMANCE OR SCORE STATISTICS & MISTRIAL REFLECTION */}
            {currentView === 'analysis' && (
              <motion.div
                key="analysis-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
              >
                <PerformanceAnalysis currentUser={currentUser} exams={exams} />
              </motion.div>
            )}

            {/* 3.1 CONFERENCE HALL BOARD & ATTENDANCE TRACKER */}
            {currentView === 'conference' && (
              <motion.div
                key="conference-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
              >
                <ConferenceHall currentUser={currentUser} users={users} />
              </motion.div>
            )}

            {/* 3.2 HOMEWORK & INTERACTIVE CLASS ASSIGNMENTS PROGRESS */}
            {currentView === 'assignments' && (
              <motion.div
                key="assignments-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
              >
                <AssignmentsView currentUser={currentUser} />
              </motion.div>
            )}

            {currentView === 'micro' && (
              <motion.div
                key="micro-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
              >
                <MicroLessonsView 
                   currentUser={currentUser} 
                   onPointsEarned={(pts) => {
                     const updUsers = users.map(u => u.id === currentUser.id ? { ...u, points: (u.points||0) + pts, assetsValue: (u.assetsValue||0) + pts } : u);
                     setUsers(updUsers);
                     saveUsers(updUsers);
                   }}
                />
              </motion.div>
            )}

            {currentView === 'shop' && (
              <motion.div
                key="shop-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
              >
                <StudentShop 
                  currentUser={currentUser} 
                  allUsers={users}
                  activeThemeId={themeKey}
                  onPurchase={(item) => {
                    const updUsers = users.map(u => u.id === currentUser.id ? { 
                      ...u, 
                      points: (u.points||0) - item.price,
                      purchasedItems: [...(u.purchasedItems||[]), item.id]
                    } : u);
                    setUsers(updUsers);
                    saveUsers(updUsers);
                  }}
                  onEquipEffect={(effectId) => {
                    const updUsers = users.map(u => u.id === currentUser.id ? { ...u, activeEffectId: effectId } : u);
                    setUsers(updUsers);
                    saveUsers(updUsers);
                  }}
                  onEquipTheme={(themeId) => {
                    handleChangeTheme(themeId as any);
                  }}
                />
              </motion.div>
            )}

            {currentView === 'attendance' && (
              <motion.div
                key="attendance-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
              >
                <AttendanceManager currentUser={currentUser} allUsers={users} />
              </motion.div>
            )}

            {currentView === 'finance-edu' && (
              <motion.div
                key="finance-edu"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
              >
              </motion.div>
            )}


            {/* 3.5 STUDENT PERSONAL SETTINGS PORTAL */}
            {currentView === 'settings' && (
              <motion.div
                key="student-settings-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="max-w-2xl mx-auto"
              >
                <div className={`border rounded-3xl p-6.5 space-y-6 shadow-xs text-right ${activeTheme.cardBg} ${activeTheme.cardBorder}`}>
                  <div className="border-b pb-4 border-gray-100/15">
                    <h2 className={`text-sm font-black ${activeTheme.textPrimary}`}>تنظیمات و شخصی‌سازی پروفایل تحصیلی</h2>
                    <p className={`text-[10.5px] mt-1 ${activeTheme.textSecondary}`}>تغییر نام نمایشی کاربری، رمز عبور اصلی عددی، و تغییر پوسته‌های کلاسی</p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className={`block text-[10px] font-black mb-1.5 ${activeTheme.textSecondary}`}>نام و نام‌خانوادگی دانش‌آموز:</label>
                      <input 
                        type="text"
                        value={studentProfileName}
                        onChange={(e) => setStudentProfileName(e.target.value)}
                        className={`w-full px-3.5 py-2.5 border rounded-xl text-xs font-bold focus:outline-hidden focus:ring-1 focus:ring-indigo-500 ${
                          activeTheme.bg.includes('gray') || activeTheme.bg.includes('slate') || activeTheme.id.includes('diamond') || activeTheme.id.includes('emerald') || activeTheme.id.includes('dark') || activeTheme.id.includes('royal') || activeTheme.id.includes('cyber')
                            ? 'bg-black/35 text-white border-white/10' 
                            : 'bg-slate-50 text-gray-800 border-gray-200 focus:bg-white'
                        }`}
                        placeholder="مثل: آیدا تهرانی"
                      />
                    </div>

                    <div>
                      <label className={`block text-[10px] font-black mb-1.5 ${activeTheme.textSecondary}`}>گذرواژه اصلی ورود (عددی):</label>
                      <input 
                        type="text"
                        value={studentProfilePasscode}
                        onChange={(e) => setStudentProfilePasscode(e.target.value)}
                        className={`w-full px-3.5 py-2.5 border rounded-xl text-xs font-mono font-bold focus:outline-hidden focus:ring-1 focus:ring-indigo-500 ${
                          activeTheme.bg.includes('gray') || activeTheme.bg.includes('slate') || activeTheme.id.includes('diamond') || activeTheme.id.includes('emerald') || activeTheme.id.includes('dark') || activeTheme.id.includes('royal') || activeTheme.id.includes('cyber')
                            ? 'bg-black/35 text-white border-white/10' 
                            : 'bg-slate-50 text-gray-800 border-gray-200 focus:bg-white'
                        }`}
                        placeholder="مثل: 1234"
                      />
                    </div>

                    {/* Premium Themes Visual Selection Grid */}
                    <div className="pt-2">
                      <label className={`block text-[10px] font-black mb-2 ${activeTheme.textSecondary}`}>انتخاب تم و پوسته بصری اختصاصی پورتال:</label>
                      <div className="grid grid-cols-2 gap-4">
                        {Object.values(combinedThemes).map((thm: any) => (
                          <button
                            key={thm.id}
                            onClick={() => handleChangeTheme(thm.id as any)}
                            className={`p-4 border rounded-3xl text-right transition-all cursor-pointer relative flex flex-col gap-3 group overflow-hidden ${
                              themeKey === thm.id 
                                ? 'border-2 border-indigo-650 bg-indigo-50/10 shadow-md scale-[1.01]' 
                                : `${activeTheme.cardBg} ${activeTheme.cardBorder}`
                            }`}
                          >
                            {/* Live mini preview mockup */}
                            <div className={`w-full h-24 rounded-2xl bg-gradient-to-br ${thm.bg} border border-black/10 shadow-inner transition-transform group-hover:scale-[1.02] relative overflow-hidden p-2 text-right flex flex-col justify-between`}>
                              {/* Mini navbar */}
                              <div className={`h-4 w-full rounded-md ${thm.navBg} text-[6px] px-1 flex items-center justify-between`}>
                                <span className="font-sans text-[7px]">داشبورد</span>
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-450 animate-pulse"></span>
                              </div>
                              {/* Mini body elements */}
                              <div className="space-y-1">
                                <div className="w-1/2 h-2 rounded bg-white/20"></div>
                                <div className="w-3/4 h-1.5 rounded bg-white/10"></div>
                              </div>
                              {/* Mini button */}
                              <div className={`h-3 w-12 rounded-xs ${thm.primary} text-[5px] flex items-center justify-center font-black`}>
                                کلید نمونه
                              </div>
                            </div>
                            <div className="flex items-center justify-between w-full">
                              <span className={`text-[11px] font-black ${themeKey === thm.id ? 'text-indigo-500 font-extrabold' : activeTheme.textPrimary}`}>{thm.name}</span>
                              {themeKey === thm.id && (
                                <span className="w-2.5 h-2.5 bg-indigo-600 rounded-full shadow-[0_0_8px_rgba(79,70,229,0.8)]" />
                              )}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className={`p-4 rounded-xl text-[9.5px] leading-relaxed font-sans ${activeTheme.accentBg}`}>
                      ⚠️ <strong>توصیه دبیرخانه آموزشگاه:</strong> رمز عبور شما بلافاصله در پایگاه داده ثبت می‌شود. کادر مدرسه قادر به بازرسی تاریخچه ورودهای ناموفق و تغییر پسوردها در پورتال اصلی خواهند بود.
                    </div>

                    <div className="flex items-center gap-3 pt-2">
                      <button
                        onClick={handleSaveStudentProfile}
                        className={`px-6 py-3 rounded-xl text-xs font-black shadow-md transition-all cursor-pointer ${activeTheme.primary}`}
                      >
                        ذخیره و همگام‌سازی اطلاعات پرونده
                      </button>
                      {studentProfileSuccess && (
                        <span className="text-[11px] text-emerald-600 font-extrabold">✓ تغییرات با موفقیت در مخزن ثبت شد!</span>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* 3.6 ANDROID APP INTEGRATION CENTER HUB */}
            {currentView === 'android-hub' && (
              <motion.div
                key="android-app-hub-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
              >
                <AndroidAppHub currentUser={currentUser} />
              </motion.div>
            )}

            {/* 4. ACTIVE EXAMS BOOKLET PORTLET */}
            {currentView === 'exams' && (() => {
              const completedCount = assignedExams.filter(e => e.submissions.some(s => s.studentId === currentUser.id)).length;
              const totalCount = assignedExams.length;
              const examProgressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
              const urgentExams = assignedExams.filter(e => !e.submissions.some(s => s.studentId === currentUser.id) && isDeadlineWithin24Hours(e.endDate));

              // Helper to calculate exam status
              const getExamStatus = (exam: Exam): 'in_progress' | 'upcoming' | 'completed' => {
                const studentSub = exam.submissions.find(s => s.studentId === currentUser.id);
                if (studentSub) {
                  return 'completed';
                }
                const now = new Date();
                if (exam.startDate) {
                  const start = parseDateStringToGregorian(exam.startDate, false);
                  if (start && now < start) {
                    return 'upcoming';
                  }
                }
                if (exam.endDate) {
                  const end = parseDateStringToGregorian(exam.endDate, true);
                  if (end && now > end) {
                    return 'completed';
                  }
                }
                return 'in_progress';
              };

              // Counts for status filters
              const countAll = assignedExams.length;
              const countInProgress = assignedExams.filter(e => getExamStatus(e) === 'in_progress').length;
              const countUpcoming = assignedExams.filter(e => getExamStatus(e) === 'upcoming').length;
              const countCompleted = assignedExams.filter(e => getExamStatus(e) === 'completed').length;

              // Filter exams by search query & status toggle
              const filteredExams = assignedExams.filter(exam => {
                const status = getExamStatus(exam);
                if (studentExamFilter !== 'all' && status !== studentExamFilter) {
                  return false;
                }
                if (studentExamSearch.trim()) {
                  const q = studentExamSearch.trim().toLowerCase();
                  const nameMatch = exam.name.toLowerCase().includes(q);
                  const subjectMatch = exam.courseSubject.toLowerCase().includes(q);
                  const descMatch = (exam.description || '').toLowerCase().includes(q);
                  if (!nameMatch && !subjectMatch && !descMatch) {
                    return false;
                  }
                }
                return true;
              });

              return (
                <motion.div
                  key="exams-view"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6"
                >
                  {/* Splash greeting banner */}
                  <div className={`bg-gradient-to-tr ${activeTheme.banner} rounded-3xl p-6.5 relative overflow-hidden shadow-xl transition-all duration-500`}>
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl" />
                    <div className="relative space-y-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 rounded-full text-indigo-100 text-[10px] font-bold uppercase">
                        <Sparkles className="w-3.5 h-3.5 text-yellow-350 animate-pulse" />
                        سامانه یکپارچه ممیزی دپارتمان متوسطه اول صفی
                      </span>
                      <h1 className="text-xl md:text-2xl font-black text-white">سلام {currentUser.name}! آماده پاسخگویی به سوالات کلاسی هستی؟</h1>
                      <p className="text-xs text-white/90 max-w-2xl leading-relaxed font-sans">
                        سیستم نگهبان پرتال با ضبط تلو تلو خوردن ماوس و تغییر وضعیت به صورت کاملاً زنده در طول برگزاری فعال آزمونها بر سلامت تحصیلی نظارت دارد. لطفا قبل از تایید نهایی برگه خود قوانین برگزاری را دقیقا مرور فرمایید.
                      </p>
                    </div>
                  </div>

                  {/* 🚨 Urgent 24-Hour Deadline Notification Banner */}
                  {urgentExams.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-gradient-to-r from-rose-500/15 via-red-500/10 to-amber-500/15 border border-rose-400/40 rounded-2.5xl p-4 text-slate-800 flex items-center justify-between gap-3 shadow-xs"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-rose-600 text-white rounded-xl animate-bounce">
                          ⏰
                        </div>
                        <div>
                          <h4 className="text-xs font-black text-rose-900 flex items-center gap-1.5">
                            هشدار مهلت اضطراری: شما {urgentExams.length} آزمون با مهلت کمتر از ۲۴ ساعت دارید!
                          </h4>
                          <p className="text-[10.5px] text-rose-700 font-sans mt-0.5">
                            عناوین نیازمند پاسخ فوری: {urgentExams.map(e => `«${e.name}»`).join('، ')}. مهلت ثبت پاسخ‌ها به زودی به پایان می‌رسد.
                          </p>
                        </div>
                      </div>
                      <span className="text-[9.5px] bg-rose-600 text-white px-2.5 py-1 rounded-lg font-black font-sans shrink-0 animate-pulse">
                        مهلت فوری ⚠️
                      </span>
                    </motion.div>
                  )}

                  {/* 🚀 Framer Motion Interactive Student Progress Bar */}
                  <div className={`p-5.5 rounded-3xl border shadow-xs transition-all ${activeTheme.cardBg} ${activeTheme.cardBorder}`}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                      <div className="flex items-center gap-2.5">
                        <div className={`p-2.5 rounded-xl ${activeTheme.indicator}`}>
                          <BarChart3 className="w-5 h-5 text-indigo-600" />
                        </div>
                        <div>
                          <h3 className={`text-xs font-black ${activeTheme.textPrimary}`}>
                            شاخص پیشرفت آزمون‌های پایه تحصیلی
                          </h3>
                          <span className={`text-[10px] font-sans ${activeTheme.textSecondary}`}>
                            {completedCount} آزمون از مجموع {totalCount} آزمون تکمیل و ارزیابی شده است
                          </span>
                        </div>
                      </div>

                      <div className="flex items-baseline gap-1 self-end sm:self-auto">
                        <span className="text-xl font-black font-mono text-indigo-600">{examProgressPercent}٪</span>
                        <span className="text-[10px] text-slate-400 font-bold">تکمیل دوره‌ای</span>
                      </div>
                    </div>

                    {/* Framer motion animated fill bar */}
                    <div className="w-full h-3.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-200 dark:border-slate-700">
                      <motion.div
                        className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-500 rounded-full shadow-xs"
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(100, examProgressPercent)}%` }}
                        transition={{ duration: 0.9, ease: "easeOut" }}
                      />
                    </div>

                    {examProgressPercent === 100 ? (
                      <div className="mt-3 text-[11px] font-bold text-emerald-600 flex items-center gap-1.5 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
                        <span>🎉</span>
                        <span>فوق‌العاده است! تمام آزمون‌های فعال این دوره را با موفقیت گذرانده‌اید.</span>
                      </div>
                    ) : totalCount > 0 ? (
                      <div className="mt-2.5 flex justify-between text-[9.5px] text-slate-400 font-sans">
                        <span>{totalCount - completedCount} آزمون باقیمانده برای رسیدن به ۱۰۰٪</span>
                        <span>درصد نهایی بر اساس عملکرد مستمر</span>
                      </div>
                    ) : null}
                  </div>

                  {/* 🔍 Search Bar & Status Filter Header */}
                  <div className={`p-4 rounded-3xl border shadow-xs space-y-3 transition-all ${activeTheme.cardBg} ${activeTheme.cardBorder}`}>
                    <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
                      
                      {/* Search Bar */}
                      <div className="relative flex-1">
                        <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-3" />
                        <input
                          type="text"
                          value={studentExamSearch}
                          onChange={(e) => setStudentExamSearch(e.target.value)}
                          placeholder="جستجوی نام آزمون یا درس (مانند: ریاضی، علوم، ترم اول...)"
                          className={`w-full pr-10 pl-9 py-2 rounded-2xl text-xs font-extrabold border transition-all focus:outline-hidden focus:ring-2 focus:ring-indigo-500/30 ${
                            activeTheme.id.includes('dark') || activeTheme.id.includes('galaxy') || activeTheme.id.includes('diamond')
                              ? 'bg-slate-800/80 text-white border-slate-700 placeholder:text-slate-500'
                              : 'bg-slate-50 text-slate-800 border-slate-200 placeholder:text-slate-400 focus:bg-white'
                          }`}
                        />
                        {studentExamSearch && (
                          <button
                            onClick={() => setStudentExamSearch('')}
                            className="absolute left-3 top-2 text-slate-400 hover:text-slate-600 p-1 rounded-full cursor-pointer"
                            title="پاکسازی جستجو"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      {/* Filter Toggles */}
                      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
                        <button
                          onClick={() => setStudentExamFilter('all')}
                          className={`px-3 py-2 rounded-2xl text-[10.5px] font-black flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                            studentExamFilter === 'all'
                              ? 'bg-indigo-600 text-white shadow-xs'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                          }`}
                        >
                          <Layers className="w-3.5 h-3.5" />
                          <span>همه</span>
                          <span className={`px-1.5 py-0.2 text-[9px] rounded-full font-mono font-bold ${
                            studentExamFilter === 'all' ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                          }`}>
                            {countAll}
                          </span>
                        </button>

                        <button
                          onClick={() => setStudentExamFilter('in_progress')}
                          className={`px-3 py-2 rounded-2xl text-[10.5px] font-black flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                            studentExamFilter === 'in_progress'
                              ? 'bg-emerald-600 text-white shadow-xs'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                          }`}
                        >
                          <PlayCircle className="w-3.5 h-3.5" />
                          <span>در حال برگزاری</span>
                          <span className={`px-1.5 py-0.2 text-[9px] rounded-full font-mono font-bold ${
                            studentExamFilter === 'in_progress' ? 'bg-white/20 text-white' : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          }`}>
                            {countInProgress}
                          </span>
                        </button>

                        <button
                          onClick={() => setStudentExamFilter('upcoming')}
                          className={`px-3 py-2 rounded-2xl text-[10.5px] font-black flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                            studentExamFilter === 'upcoming'
                              ? 'bg-amber-500 text-slate-950 shadow-xs'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                          }`}
                        >
                          <Clock className="w-3.5 h-3.5" />
                          <span>پیش‌رو</span>
                          <span className={`px-1.5 py-0.2 text-[9px] rounded-full font-mono font-bold ${
                            studentExamFilter === 'upcoming' ? 'bg-black/10 text-slate-950' : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                          }`}>
                            {countUpcoming}
                          </span>
                        </button>

                        <button
                          onClick={() => setStudentExamFilter('completed')}
                          className={`px-3 py-2 rounded-2xl text-[10.5px] font-black flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                            studentExamFilter === 'completed'
                              ? 'bg-purple-600 text-white shadow-xs'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>تکمیل‌شده</span>
                          <span className={`px-1.5 py-0.2 text-[9px] rounded-full font-mono font-bold ${
                            studentExamFilter === 'completed' ? 'bg-white/20 text-white' : 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300'
                          }`}>
                            {countCompleted}
                          </span>
                        </button>
                      </div>

                    </div>
                  </div>

                  {/* Title list */}
                  <div className="flex items-center justify-between flex-wrap gap-4">
                    <div>
                      <span className="text-[10px] bg-slate-100 border rounded-md px-2.5 py-1 text-slate-700 font-bold">پایه تحصیلی {currentUser.grade}م دوره اول متوسطه</span>
                      <h2 className="text-sm font-black text-gray-800 mt-2.5 font-sans">
                        آزمون‌های کتابچه ({filteredExams.length} عنوان):
                      </h2>
                    </div>
                    
                    {/* Subject labels mini guidance */}
                    <div className="flex gap-2 text-[9px] font-bold">
                      <span className="bg-orange-50 text-orange-600 px-2 py-1 rounded border border-orange-150">ریاضیات</span>
                      <span className="bg-blue-50 text-blue-600 px-2 py-1 rounded border border-blue-150">علوم تجربی</span>
                      <span className="bg-emerald-50 text-emerald-600 px-2 py-1 rounded border border-emerald-150">ادبیات فارسی</span>
                    </div>
                  </div>

                  {/* Active Assigned dynamic exam listings */}
                  <motion.div 
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                    variants={{
                      hidden: { opacity: 0 },
                      show: {
                        opacity: 1,
                        transition: {
                          staggerChildren: 0.1
                        }
                      }
                    }}
                    initial="hidden"
                    animate="show"
                  >
                    {filteredExams.map(exam => {
                      const studentSub = exam.submissions.find(s => s.studentId === currentUser.id);
                      const isGraded = studentSub?.status === 'graded';
                      const isUrgent = !studentSub && isDeadlineWithin24Hours(exam.endDate);
                      const status = getExamStatus(exam);

                      return (
                        <motion.div 
                          key={exam.id} 
                          variants={{
                            hidden: { opacity: 0, y: 35 },
                            show: { 
                              opacity: 1, 
                              y: 0,
                              transition: {
                                type: "spring",
                                bounce: 0.15,
                                duration: 0.6
                              }
                            }
                          }}
                          className={`border rounded-3xl p-5 hover:shadow-md transition-all flex flex-col justify-between h-60 relative overflow-hidden ${
                            studentSub && !activeTheme.id.includes('diamond') && !activeTheme.id.includes('emerald') ? 'opacity-85 bg-slate-50/50' : ''
                          } ${activeTheme.cardBg} ${activeTheme.cardBorder}`}
                        >
                          {/* Upper color ribbon matching subjects */}
                          <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${
                            exam.courseSubject === 'ریاضی' ? 'from-orange-400 to-amber-500' :
                            exam.courseSubject === 'علوم' ? 'from-indigo-500 to-sky-500' : 'from-emerald-400 to-teal-500'
                          }`} />

                          <div className="pt-1">
                            <div className="flex justify-between items-center mb-1">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className={`text-[9.5px] px-2 py-0.5 rounded font-bold font-sans border ${activeTheme.indicator}`}>
                                  دکترین {exam.courseSubject}
                                </span>

                                {/* Status Badge */}
                                {status === 'completed' && (
                                  <span className="text-[8.5px] bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300 font-bold px-1.5 py-0.5 rounded-md flex items-center gap-0.5">
                                    <CheckCircle2 className="w-3 h-3" /> تکمیل‌شده
                                  </span>
                                )}
                                {status === 'upcoming' && (
                                  <span className="text-[8.5px] bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300 font-bold px-1.5 py-0.5 rounded-md flex items-center gap-0.5">
                                    <Clock className="w-3 h-3" /> پیش‌رو
                                  </span>
                                )}
                                {status === 'in_progress' && (
                                  <span className="text-[8.5px] bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300 font-bold px-1.5 py-0.5 rounded-md flex items-center gap-0.5">
                                    <PlayCircle className="w-3 h-3" /> در حال برگزاری
                                  </span>
                                )}

                                {isUrgent && (
                                  <span className="text-[8.5px] bg-rose-500 text-white font-black px-1.5 py-0.5 rounded-full animate-pulse flex items-center gap-0.5">
                                    ⏰ کمتر از ۲۴ ساعت
                                  </span>
                                )}
                              </div>
                              <span className={`text-[9.5px] font-mono font-black ${activeTheme.textSecondary}`}>ساعت امتحان: {exam.timeLimit} دقیقه</span>
                            </div>

                            <h3 className={`font-extrabold text-xs lines-clamp-1 mt-1 ${activeTheme.textPrimary}`}>{exam.name}</h3>
                            <p className={`text-[10px] mt-1 lines-clamp-2 leading-relaxed ${activeTheme.textSecondary}`}>{exam.description || 'امتحان جامع سنجش مستمر نوبت اول متوسطه'}</p>
                            
                            {/* Display start and end scheduling dates */}
                            {exam.startDate && exam.endDate && (
                              <>
                                <div className={`text-[9px] border px-2.5 py-0.5 rounded-lg font-sans mt-1.5 flex items-center justify-between ${activeTheme.indicator}`}>
                                  <span className="font-bold">📅 مهلت پاسخگویی:</span>
                                  <span className="font-mono font-bold">{exam.startDate} الی {exam.endDate}</span>
                                </div>
                                <ExamCountdown endDate={exam.endDate} />
                              </>
                            )}
                          </div>

                          <div className="flex justify-between items-center mt-2 pt-1 border-t border-gray-100/30">
                            {studentSub ? (
                              <div className="flex items-center gap-1">
                                {isGraded ? (
                                  <span className={`px-2 py-0.5 rounded text-[10px] font-black border ${activeTheme.indicator || 'bg-emerald-50 text-emerald-800'}`}>
                                    نمره: {studentSub.finalGrade} / ۲۰
                                  </span>
                                ) : (
                                  <span className="text-amber-600 font-extrabold bg-amber-550/10 px-1.5 py-0.5 rounded text-[9px] border border-amber-250 animate-pulse">در انتظار تصحیح</span>
                                )}
                              </div>
                            ) : status === 'upcoming' ? (
                              <span className="text-[9.5px] font-bold border px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border-amber-200">به زودی</span>
                            ) : (
                              <span className={`text-[9.5px] font-bold border px-1.5 py-0.5 rounded ${activeTheme.indicator}`}>آزمون جدید</span>
                            )}

                            <button
                              onClick={() => {
                                if (status === 'upcoming' && !studentSub) {
                                  alert(`زمان شروع این آزمون هنوز فرا نرسیده است.\nتاریخ شروع: ${exam.startDate || 'تعیین‌شده به زودی'}`);
                                  return;
                                }
                                setSelectedExamId(exam.id);
                              }}
                              className={`px-3 py-1.5 text-[10px] font-black rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                                studentSub 
                                  ? 'bg-slate-500/10 hover:bg-slate-500/20 ' + activeTheme.textPrimary
                                  : status === 'upcoming'
                                    ? 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400 cursor-not-allowed'
                                    : activeTheme.primary
                              }`}
                            >
                              {studentSub ? 'برگه و بازخوردها' : status === 'upcoming' ? 'شروع‌نشده (پیش‌رو)' : 'شروع آزمون'}
                            </button>
                          </div>
                        </motion.div>
                      );
                    })}

                    {filteredExams.length === 0 && (
                      <div className={`col-span-full border p-12 text-center rounded-3xl space-y-3 ${activeTheme.cardBg} ${activeTheme.cardBorder} ${activeTheme.textSecondary}`}>
                        <div className="text-3xl">🔍</div>
                        <p className="text-sm font-bold">
                          {studentExamSearch.trim() || studentExamFilter !== 'all'
                            ? 'هیچ آزمونی مطابق با جستجو یا فیلتر انتخابی شما پیدا نشد.'
                            : 'هیچ آزمون سازمان‌یافته‌ای هم اکنون برای پایه تحصیلی شما بارگذاری نشده است.'}
                        </p>
                        {(studentExamSearch.trim() || studentExamFilter !== 'all') && (
                          <button
                            onClick={() => {
                              setStudentExamSearch('');
                              setStudentExamFilter('all');
                            }}
                            className="px-4 py-2 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-xl text-xs font-black transition-all cursor-pointer"
                          >
                            نمایش همه آزمون‌ها
                          </button>
                        )}
                      </div>
                    )}
                  </motion.div>
                </motion.div>
              );
            })()}
          </AnimatePresence>
        </div>

        {/* 📱 Mobile Bottom Dock - visible only in Mobile viewports and active Android App mode */}
        {isMobile && (
          <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900 backdrop-blur-md border-t border-gray-200/80 dark:border-slate-800 px-4 py-2 flex items-center justify-around shadow-[0_-4px_20px_rgba(0,0,0,0.08)] pb-safe">
            {/* Exams */}
            <button
              onClick={() => { setCurrentView('exams'); setIsMobileMoreOpen(false); }}
              className={`flex flex-col items-center justify-center gap-1 transition-all text-center cursor-pointer ${
                currentView === 'exams' ? 'text-indigo-600 scale-105 font-black' : 'text-gray-400 dark:text-gray-500 font-bold'
              }`}
            >
              <BookOpen className="w-5 h-5 flex-shrink-0" />
              <span className="text-[9px]">آزمون‌ها</span>
            </button>

            {/* Assignments */}
            {(config.enableAssignments !== false) && (
              <button
                onClick={() => { setCurrentView('assignments'); setIsMobileMoreOpen(false); }}
                className={`flex flex-col items-center justify-center gap-1 transition-all text-center relative cursor-pointer ${
                  currentView === 'assignments' ? 'text-teal-600 scale-105 font-black' : 'text-gray-400 dark:text-gray-500 font-bold'
                }`}
              >
                {pendingAssignmentsCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-rose-500 text-white text-[8px] font-black w-3.5 h-3.5 rounded-full flex items-center justify-center animate-pulse">
                    {pendingAssignmentsCount}
                  </span>
                )}
                <ClipboardList className="w-5 h-5 flex-shrink-0" />
                <span className="text-[9px]">تکالیف</span>
              </button>
            )}

            {/* Attendance */}
            <button
              onClick={() => { setCurrentView('attendance'); setIsMobileMoreOpen(false); }}
              className={`flex flex-col items-center justify-center gap-1 transition-all text-center cursor-pointer ${
                currentView === 'attendance' ? 'text-slate-700 dark:text-slate-250 scale-105 font-black' : 'text-gray-400 dark:text-gray-500 font-bold'
              }`}
            >
              <CheckSquare className="w-5 h-5 flex-shrink-0" />
              <span className="text-[9px]">حضور و غیاب</span>
            </button>

            {/* Analysis */}
            <button
              onClick={() => { setCurrentView('analysis'); setIsMobileMoreOpen(false); }}
              className={`flex flex-col items-center justify-center gap-1 transition-all text-center cursor-pointer ${
                currentView === 'analysis' ? 'text-indigo-600 scale-105 font-black' : 'text-gray-400 dark:text-gray-500 font-bold'
              }`}
            >
              <BarChart3 className="w-5 h-5 flex-shrink-0" />
              <span className="text-[9px]">کارنامه علمی</span>
            </button>

            {/* More Drawer Trigger */}
            <button
              onClick={() => setIsMobileMoreOpen(prev => !prev)}
              className={`flex flex-col items-center justify-center gap-1 transition-all text-center relative cursor-pointer ${
                isMobileMoreOpen ? 'text-amber-500 scale-105 font-black' : 'text-gray-400 dark:text-gray-500 font-bold'
              }`}
            >
              <MoreHorizontal className="w-5 h-5 flex-shrink-0" />
              <span className="text-[9px]">بیشتر</span>
            </button>
          </div>
        )}

        {/* 🎛️ Drawer for secondary views (Shop, literary, forums etc) */}
        <AnimatePresence>
          {isMobile && isMobileMoreOpen && (
            <>
              {/* Backdrop overlay */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.6 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsMobileMoreOpen(false)}
                className="fixed inset-0 bg-black z-35 backdrop-blur-xs"
              />
              {/* Drawer content sliding up */}
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', damping: 24, stiffness: 210 }}
                className="fixed bottom-14 left-0 right-0 z-35 bg-slate-900 border-t border-slate-800 text-white rounded-t-[32px] p-6 text-right max-h-[75vh] overflow-y-auto"
                dir="rtl"
              >
                <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
                  <span className="text-xs font-black text-amber-300">سایر خدمات پرتال هوشمند سپهر</span>
                  <button 
                    onClick={() => setIsMobileMoreOpen(false)}
                    className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-400 rounded-lg cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 pb-8">
                  {/* Shop */}
                  <button
                    onClick={() => { setCurrentView('shop'); setIsMobileMoreOpen(false); }}
                    className={`p-3 rounded-xl flex items-center gap-2.5 border text-right transition-all cursor-pointer ${
                      currentView === 'shop' ? 'bg-indigo-600/30 border-indigo-500 text-indigo-300' : 'bg-slate-800/40 border-slate-700 hover:bg-slate-850'
                    }`}
                  >
                    <div className="p-2 bg-indigo-505/20 text-indigo-300 rounded-lg">
                      <ShoppingCart className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10.5px] font-black leading-tight">فروشگاه امتیاز</span>
                      <span className="text-[8px] text-slate-400">خرید جوایز کلاسی</span>
                    </div>
                  </button>

                  {/* MicroLessons */}
                  <button
                    onClick={() => { setCurrentView('micro'); setIsMobileMoreOpen(false); }}
                    className={`p-3 rounded-xl flex items-center gap-2.5 border text-right transition-all cursor-pointer ${
                      currentView === 'micro' ? 'bg-indigo-600/30 border-indigo-500 text-indigo-300' : 'bg-slate-800/40 border-slate-700 hover:bg-slate-850'
                    }`}
                  >
                    <div className="p-2 bg-emerald-500/20 text-emerald-305 rounded-lg">
                      <Lightbulb className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10.5px] font-black leading-tight">مسابقه و چالش</span>
                      <span className="text-[8px] text-slate-400">کسب امتیاز با علم</span>
                    </div>
                  </button>

                  {/* Forums */}
                  <button
                    onClick={() => { setCurrentView('forum'); setIsMobileMoreOpen(false); }}
                    className={`p-3 rounded-xl flex items-center gap-2.5 border text-right transition-all cursor-pointer ${
                      currentView === 'forum' ? 'bg-indigo-600/30 border-indigo-500 text-indigo-300' : 'bg-slate-800/40 border-slate-700 hover:bg-slate-850'
                    }`}
                  >
                    <div className="p-2 bg-orange-500/20 text-orange-355 rounded-lg">
                      <Flame className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10.5px] font-black leading-tight">تالار گفتگو</span>
                      <span className="text-[8px] text-slate-400">مثبت Munta کلاسی</span>
                    </div>
                  </button>

                  {/* Formula Hub / Study hub */}
                  <button
                    onClick={() => { setCurrentView('study-hub'); setIsMobileMoreOpen(false); }}
                    className={`p-3 rounded-xl flex items-center gap-2.5 border text-right transition-all cursor-pointer ${
                      currentView === 'study-hub' ? 'bg-indigo-600/30 border-indigo-500 text-indigo-300' : 'bg-slate-800/40 border-slate-700 hover:bg-slate-850'
                    }`}
                  >
                    <div className="p-2 bg-purple-500/20 text-purple-305 rounded-lg">
                      <BookOpenText className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10.5px] font-black leading-tight">پایگاه فرمول</span>
                      <span className="text-[8px] text-slate-400">کارگاه و یادداشت کلاسی</span>
                    </div>
                  </button>

                  {/* Literary Club */}
                  <button
                    onClick={() => { setCurrentView('literary'); setIsMobileMoreOpen(false); }}
                    className={`p-3 rounded-xl flex items-center gap-2.5 border text-right transition-all cursor-pointer ${
                      currentView === 'literary' ? 'bg-indigo-600/30 border-indigo-500 text-indigo-300' : 'bg-slate-800/40 border-slate-700 hover:bg-slate-850'
                    }`}
                  >
                    <div className="p-2 bg-yellow-500/20 text-yellow-355 rounded-lg">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10.5px] font-black leading-tight">کارگاه لغت</span>
                      <span className="text-[8px] text-slate-400">واژه‌آموزی برترین‌ها</span>
                    </div>
                  </button>

                  {/* Conference Hall */}
                  <button
                    onClick={() => { setCurrentView('conference'); setIsMobileMoreOpen(false); }}
                    className={`p-3 rounded-xl flex items-center gap-2.5 border text-right transition-all cursor-pointer ${
                      currentView === 'conference' ? 'bg-indigo-600/30 border-indigo-500 text-indigo-300' : 'bg-slate-800/40 border-slate-700 hover:bg-slate-850'
                    }`}
                  >
                    <div className="p-2 bg-cyan-500/20 text-cyan-305 rounded-lg">
                      <Tv className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10.5px] font-black leading-tight">سالن همایش</span>
                      <span className="text-[8px] text-slate-400">ویدیو، اخبار و بردها</span>
                    </div>
                  </button>

                  {/* Settings */}
                  <button
                    onClick={() => { setCurrentView('settings'); setIsMobileMoreOpen(false); }}
                    className={`p-3 rounded-xl flex items-center gap-2.5 border text-right transition-all cursor-pointer ${
                      currentView === 'settings' ? 'bg-indigo-600/30 border-indigo-500 text-indigo-300' : 'bg-slate-800/40 border-slate-700 hover:bg-slate-850'
                    }`}
                  >
                    <div className="p-2 bg-slate-500/20 text-slate-305 rounded-lg">
                      <User className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10.5px] font-black leading-tight">پروفایل کاربری</span>
                      <span className="text-[8px] text-slate-400">شخصی‌سازی نام و تم</span>
                    </div>
                  </button>

                  {/* Android Hub */}
                  <button
                    onClick={() => { setCurrentView('android-hub'); setIsMobileMoreOpen(false); }}
                    className={`p-3 rounded-xl flex items-center gap-2.5 border text-right transition-all cursor-pointer ${
                      currentView === 'android-hub' ? 'bg-amber-600/30 border-amber-500 text-amber-300' : 'bg-slate-800/40 border-slate-700 hover:bg-slate-850'
                    }`}
                  >
                    <div className="p-2 bg-amber-500/20 text-amber-300 rounded-lg">
                      <Smartphone className="w-4 h-4 animate-bounce" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10.5px] font-black leading-tight text-amber-305">اتصال به اندروید</span>
                      <span className="text-[8px] text-amber-400">کد وب‌سرویس AutoLogin</span>
                    </div>
                  </button>
                </div>

                {/* User details and full logout */}
                <div className="border-t border-slate-800 pt-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-slate-700 flex items-center justify-center font-bold text-xs">
                      {currentUser.name[1] || currentUser.name[0]}
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-bold text-slate-200 block">{currentUser.name}</span>
                      <span className="text-[8px] text-slate-400 block">شناسه ورود: {currentUser.username}</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => { handleLogout(); setIsMobileMoreOpen(false); }}
                    className="px-3 py-1.5 bg-rose-600/30 hover:bg-rose-500/40 border border-rose-550 text-rose-300 font-bold text-[10px] rounded-lg flex items-center gap-1 transition-all cursor-pointer"
                  >
                    <LogOut className="w-3 h-3" />
                    <span>خروج کامل</span>
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Unified minimal school Footer */}
        <footer className="mt-20 border-t py-8 text-center bg-white/60">
          <p className="text-xs text-slate-400 flex items-center justify-center gap-1.5 font-sans">
            <span>پورتال جامع برگزاری و تحلیل هوشمند آزمون‌های کتبی صفی</span>
            <Sparkles className="w-4 h-4 text-pink-500 animate-pulse" />
          </p>
          <p className="text-[10px] text-slate-400 mt-1">طراحی ممتاز و ارتقا یافته با پوسته‌های سفارشی، کادر تبارشناسی و تحلیل‌گر تکرارها</p>
        </footer>
      </div>
    );
  }

  // 2. RENDER TEACHERS, PRINCIPALS & SUPREME OWNER ADMIN VIEW (Directly inside integrated panels)
  if (activeExam) {
    return (
      <div className={`min-h-screen bg-gradient-to-b ${activeTheme.bg} transition-all duration-500`} dir="rtl">
        <ExamDetail
          exam={activeExam}
          currentUser={currentUser}
          config={config}
          onBack={() => setSelectedExamId(null)}
          onSaveExam={handleUpdateExamByTeacher}
          allUsers={users}
        />
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gradient-to-b ${activeTheme.bg} transition-all duration-500`} dir="rtl">
      <AdminPanel
        exams={exams}
        users={users}
        currentUser={currentUser}
        config={config}
        onUpdateConfig={handleUpdateConfig}
        onUpdateUsers={(updatedUsers) => {
          setUsers(updatedUsers);
          saveUsers(updatedUsers);
        }}
        onAddExam={handleAddExamByTeacher}
        onUpdateExam={handleUpdateExamByTeacher}
        onDeleteExam={handleDeleteExamByTeacher}
        onLogout={handleLogout}
        themeKey={themeKey}
        onChangeTheme={(k) => {
          setThemeKey(k as any);
          localStorage.setItem('portal_current_theme_key', k);
        }}
        onUpdateCurrentUser={handleUpdateCurrentUser}
      />
    </div>
  );
}
