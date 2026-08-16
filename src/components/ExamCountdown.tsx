import React, { useState, useEffect } from 'react';
import { Clock, AlertTriangle } from 'lucide-react';

interface ExamCountdownProps {
  endDate?: string;
}

export function parseDateStringToGregorian(dateStr: string, isEndOfDay: boolean = true): Date | null {
  if (!dateStr) return null;
  // Convert Persian numbers to English
  const englishDigits = dateStr.replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
  
  // Match digits
  const parts = englishDigits.match(/(\d+)/g);
  if (!parts || parts.length < 3) return null;
  
  const y = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10);
  const d = parseInt(parts[2], 10);
  
  const timeOffset = isEndOfDay ? (23 * 3600 + 59 * 60 + 59) * 1000 : 0;

  if (y > 1300 && y < 1500) {
    // Jalali Month Days
    const jMonthDays = [0, 31, 31, 31, 31, 31, 31, 30, 30, 30, 30, 30, 29];
    let jy = y - 979;
    let jm = m;
    let jd = d;
    
    let jalaliEpochDays = jy * 365 + Math.floor(jy / 33) * 8 + Math.floor(((jy % 33) + 3) / 4);
    for (let i = 1; i < jm; i++) {
      jalaliEpochDays += jMonthDays[i];
    }
    jalaliEpochDays += jd - 1;
    
    const gEpochRaw = Date.UTC(1600, 2, 20); // 1600-03-20 UTC
    return new Date(gEpochRaw + jalaliEpochDays * 24 * 3600 * 1000 + timeOffset);
  } else {
    // Gregorian calendar
    return new Date(y, m - 1, d, isEndOfDay ? 23 : 0, isEndOfDay ? 59 : 0, isEndOfDay ? 59 : 0);
  }
}

export default function ExamCountdown({ endDate }: ExamCountdownProps) {
  const [timeLeft, setTimeLeft] = useState<string>('');
  const [isOver, setIsOver] = useState<boolean>(false);
  const [isUrgent, setIsUrgent] = useState<boolean>(false);

  useEffect(() => {
    if (!endDate) {
      setTimeLeft('نامحدود');
      return;
    }

    const targetDate = parseDateStringToGregorian(endDate);
    if (!targetDate) {
      setTimeLeft(endDate);
      return;
    }

    const updateTimer = () => {
      const now = new Date();
      const diffMs = targetDate.getTime() - now.getTime();

      if (diffMs <= 0) {
        setTimeLeft('پایان مهلت شرکت');
        setIsOver(true);
        setIsUrgent(false);
        return;
      }

      setIsOver(false);

      const totalSecs = Math.floor(diffMs / 1000);
      const days = Math.floor(totalSecs / (3600 * 24));
      const hours = Math.floor((totalSecs % (3600 * 24)) / 3600);
      const mins = Math.floor((totalSecs % 3600) / 60);
      const secs = totalSecs % 60;

      // Urgent if less than 6 hours remaining
      if (days === 0 && hours < 6) {
        setIsUrgent(true);
      } else {
        setIsUrgent(false);
      }

      let parts: string[] = [];
      if (days > 0) parts.push(`${days} روز`);
      if (hours > 0 || days > 0) parts.push(`${hours} ساعت`);
      parts.push(`${mins} دقیقه`);
      parts.push(`${secs} ثانیه`);

      setTimeLeft(parts.join(' و '));
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [endDate]);

  if (!endDate) return null;

  return (
    <div 
      className={`text-[9.5px] font-sans px-2.5 py-1.5 rounded-xl border flex items-center gap-1.5 transition-all mt-1.5 font-bold ${
        isOver 
          ? 'bg-red-50 text-red-600 border-red-200' 
          : isUrgent 
            ? 'bg-amber-50 text-amber-700 border-amber-300 animate-pulse font-extrabold' 
            : 'bg-indigo-50 text-indigo-700 border-indigo-150'
      }`}
    >
      {isOver || isUrgent ? (
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
      ) : (
        <Clock className="w-3.5 h-3.5 shrink-0" />
      )}
      <span>مهلت باقی‌مانده:</span>
      <span className="font-mono">{timeLeft}</span>
    </div>
  );
}
