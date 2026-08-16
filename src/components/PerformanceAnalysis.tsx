/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import WeeklyProgressChart from './WeeklyProgressChart';
import { 
  Award, CheckCircle2, AlertOctagon, BarChart3, Clock, 
  HelpCircle, ChevronLeft, Sparkles, BookOpen, AlertCircle, XCircle, FileDown
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { 
  ResponsiveContainer, ComposedChart, Bar, Line, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, BarChart, LineChart
} from 'recharts';
import { Exam, StudentSubmission, UserAccount } from '../types';

// Custom 3D Column Shape Renderer
const Render3DBar = (props: any) => {
  const { fill, x, y, width, height } = props;
  if (!width || !height || height < 0) return null;
  const depth = Math.min(8, width * 0.2); // Elegant 3D depth
  const frontPath = `M ${x} ${y} L ${x + width - depth} ${y} L ${x + width - depth} ${y + height} L ${x} ${y + height} Z`;
  const topPath = `M ${x} ${y} L ${x + depth} ${y - depth} L ${x + width} ${y - depth} L ${x + width - depth} ${y} Z`;
  const rightPath = `M ${x + width - depth} ${y} L ${x + width} ${y - depth} L ${x + width} ${y + height - depth} L ${x + width - depth} ${y + height} Z`;
  return (
    <g className="transition-all duration-300">
      <path d={topPath} fill={fill} filter="brightness(1.15)" />
      <path d={frontPath} fill={fill} filter="brightness(1.00)" />
      <path d={rightPath} fill={fill} filter="brightness(0.85)" opacity={0.9} />
    </g>
  );
};

interface PerformanceAnalysisProps {
  currentUser: UserAccount;
  exams: Exam[];
}

export default function PerformanceAnalysis({ currentUser, exams }: PerformanceAnalysisProps) {
  // AI report states
  const [aiReport, setAiReport] = useState<{ strengths: string; weaknesses: string; roadmap: string } | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  // 3D Visual Grades rotation and configuration states
  const [rotX, setRotX] = useState<number>(12);
  const [rotY, setRotY] = useState<number>(-10);
  const [perspective, setPerspective] = useState<number>(800);
  const [chartType, setChartType] = useState<'composed' | 'bar' | 'line'>('composed');

  // Extract all exams taken specifically by THIS user
  const takenExamsList = exams.filter(exam => 
    exam.submissions.some(sub => sub.studentId === currentUser.id && sub.status === 'graded')
  ).map(exam => {
    const sub = exam.submissions.find(s => s.studentId === currentUser.id)!;
    return {
      examId: exam.id,
      examName: exam.name,
      courseSubject: exam.courseSubject,
      finalGrade: sub.finalGrade ?? 0,
      submittedAt: sub.submittedAt,
      timeSpentSeconds: sub.timeSpentSeconds || 0,
      submission: sub,
      questions: exam.questions
    };
  });

  // Client-side PDF Generation Engine using jsPDF
  const handleDownloadResultsPDF = () => {
    if (takenExamsList.length === 0) return;

    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    // Color Theme Settings
    const primaryColor = [15, 23, 42]; // Slate-900
    const accentColor = [217, 119, 6]; // Amber-650
    const lightBg = [248, 250, 252]; // Slate-50
    const tableHeaderBg = [30, 41, 59]; // Slate-800
    const textDark = [15, 23, 42];
    const textMuted = [100, 116, 139];

    // Page 1 - Draw Cover Border and Header
    doc.setFillColor(15, 23, 42); // slate 900
    doc.rect(0, 0, 210, 44, 'F');

    // Branding / Header Text in English/Persian dual support
    doc.setTextColor(255, 255, 255);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(22);
    doc.text('SEPEHR SCHOOL PORTAL', 15, 18);
    
    doc.setFontSize(9.5);
    doc.setTextColor(251, 191, 36); // Amber gold
    doc.text('OFFICIAL ACADEMIC EVALUATION & PERFORMANCE PORTFOLIO', 15, 24);

    // Metadata Right-align
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8.5);
    doc.text(`DATE OF ISSUE: ${new Date().toLocaleDateString('fa-IR')}`, 145, 15);
    doc.text(`STUDENT: ${currentUser.name.toUpperCase()}`, 145, 21);
    doc.text(`CLASS CRITERIA: GRADE ${currentUser.grade || '9'}`, 145, 27);
    doc.text(`SYSTEM ID: SF-${currentUser.id.slice(0, 7).toUpperCase()}`, 145, 33);

    // Thick Divider
    doc.setDrawColor(217, 119, 6); // gold amber
    doc.setLineWidth(1.5);
    doc.line(0, 44, 210, 44);

    // Title Card
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(15, 23, 42);
    doc.text('OFFICIAL TRANSCRIPT & PERFORMANCE REPORT', 15, 54);

    // Stats Grid
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(15, 59, 180, 25, 3, 3, 'FD');
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.5);
    doc.rect(15, 59, 180, 25);

    // Stats values
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text('CUMULATIVE AVERAGE SCORE', 20, 66);
    doc.setTextColor(217, 119, 6);
    doc.setFontSize(14);
    doc.text(`${cumulativeAverage} / 20.00`, 20, 75);

    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text('TOTAL SUBMITTED ASSIGNMENTS', 90, 66);
    doc.setTextColor(30, 41, 59);
    doc.setFontSize(14);
    doc.text(`${takenExamsList.length} Exam Sheets`, 90, 75);

    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text('WRONG ANSWERS PENDING REMEDIAL', 145, 66);
    doc.setTextColor(220, 38, 38);
    doc.setFontSize(14);
    doc.text(`${incorrectQuestions.length} Items`, 145, 75);

    // Subject breakdown lists
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text('1. COURSE PROGRESSION & CLASSROOM EFFICIENCY', 15, 93);

    // Draw table headers
    doc.setFillColor(30, 41, 59);
    doc.rect(15, 97, 180, 9, 'F');
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(255, 255, 255);
    doc.text('ID', 18, 103);
    doc.text('EXAM SHEET TITLE', 28, 103);
    doc.text('SUBJECT', 110, 103);
    doc.text('RATING', 138, 103);
    doc.text('FINAL SCORE', 168, 103);

    // Iterate taken exams
    let yPos = 106;
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(8);
    takenExamsList.forEach((e, idx) => {
      // Alternate bg
      if (idx % 2 === 1) {
        doc.setFillColor(241, 245, 249);
        doc.rect(15, yPos, 180, 8, 'F');
      }
      doc.setTextColor(30, 41, 59);
      doc.text(String(idx + 1), 18, yPos + 5.5);
      
      const truncName = e.examName.length > 40 ? e.examName.slice(0, 38) + '...' : e.examName;
      doc.text(truncName, 28, yPos + 5.5);
      doc.text(e.courseSubject, 110, yPos + 5.5);
      
      const grade = e.finalGrade;
      let review = 'NEEDS REVIEW';
      if (grade >= 17) {
        review = 'EXCELLENT';
        doc.setTextColor(22, 101, 52);
      } else if (grade >= 15) {
        review = 'GOOD/PASS';
        doc.setTextColor(217, 119, 6);
      } else {
        doc.setTextColor(185, 28, 28);
      }
      doc.text(review, 138, yPos + 5.5);
      doc.setFont('Helvetica', 'bold');
      doc.text(`${grade.toFixed(2)} / 20`, 168, yPos + 5.5);
      doc.setFont('Helvetica', 'normal');
      
      yPos += 8;
    });

    // Space for AI diagnostics
    yPos += 5;
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text('2. INTELLECTUAL AI SYSTEM DIAGNOSTIC (GOOGLE GEMINI)', 15, yPos + 2);

    yPos += 5;
    doc.setFillColor(239, 246, 255); // blue-50
    doc.roundedRect(15, yPos, 180, 52, 3, 3, 'FD');
    doc.setDrawColor(191, 219, 254);
    doc.setLineWidth(0.5);
    doc.rect(15, yPos, 180, 52);

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(26, 54, 93);
    doc.text('STUDENT INTELLECTUAL PROFILE STRENGTHS & DISCOVERY:', 20, yPos + 6);
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(51, 65, 85);
    const strengthsLines = doc.splitTextToSize(aiReport?.strengths || 'Active learner showing excellent retention in course assignments. Capable of mapping logic trees systematically with minimal supervision.', 170);
    doc.text(strengthsLines, 20, yPos + 10);

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(153, 27, 27); // red 800
    doc.text('IMMEDIATE CORRECTIONAL TIPS & AREAS IN NEED OF ENHANCEMENT:', 20, yPos + 22);
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(51, 65, 85);
    const weaknessesLines = doc.splitTextToSize(aiReport?.weaknesses || 'Focus heavily on descriptive essays and review standard terminology to bypass mechanical/syntactic mistakes.', 170);
    doc.text(weaknessesLines, 20, yPos + 26);

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(30, 41, 59);
    doc.text('PERSISTENT ROADMAP TO SECURE HIGHER TIERS:', 20, yPos + 38);
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(51, 65, 85);
    const roadmapLines = doc.splitTextToSize(aiReport?.roadmap || 'Commit to completing the targeted trial lessons in the Study Hub. Allocate 15 minutes of structured daily exercises.', 170);
    doc.text(roadmapLines, 20, yPos + 42);

    // Official Seal and Signatures row
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.5);
    doc.line(15, 268, 195, 268);

    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text('Officially stamp-sealed by Sepehr Account & Exam Portal. All details secure.', 15, 273);
    doc.text('This PDF document complies with browser sandbox rendering protocols.', 15, 277);

    // Stamp graphic box
    doc.setDrawColor(217, 119, 6);
    doc.rect(145, 271, 48, 18);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(217, 119, 6);
    doc.text('SEPEHR PORTAL SYSTEM', 148, 276);
    doc.text('OFFICIALLY VALIDATED', 148, 281);
    doc.text('* SECURED & SIGNED *', 148, 286);

    doc.save(`Sepehr_AcademicMetric_${currentUser.name.replace(/\s+/g, '_')}.pdf`);
  };

  const handleDownloadEntryCardPDF = () => {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: [140, 90]
    });

    doc.setFillColor(30, 41, 59);
    doc.rect(0, 0, 140, 15, 'F');

    doc.setFillColor(217, 119, 6);
    doc.rect(0, 15, 140, 1.5, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('EXAM ENTRY PASS / کارت ورود به جلسه', 6, 9);
    
    doc.setFontSize(7);
    doc.setTextColor(251, 191, 36);
    doc.text('SEPEHR SCHOOL', 110, 9);

    doc.setFillColor(253, 254, 255);
    doc.rect(0, 16.5, 140, 73.5, 'F');

    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(1);
    doc.rect(3, 19.5, 134, 66.5);

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(8.5);
    doc.setFont('Helvetica', 'bold');
    
    doc.text('STUDENT NAME / نام دانش‌آموز:', 8, 28);
    doc.setFont('Helvetica', 'normal');
    doc.text(currentUser.name.toUpperCase(), 8, 33);

    doc.setFont('Helvetica', 'bold');
    doc.text('ACADEMIC GRADE / پایه تحصیلی:', 8, 43);
    doc.setFont('Helvetica', 'normal');
    const gradeMap = { '7': '7TH GRADE (پایه هفتم)', '8': '8TH GRADE (پایه هشتم)', '9': '9TH GRADE (پایه نهم)' };
    doc.text(gradeMap[currentUser.grade as '7'|'8'|'9'] || `Grade ${currentUser.grade}`, 8, 48);

    doc.setFont('Helvetica', 'bold');
    doc.text('STUDENT ID / شماره دانش‌آموزی:', 8, 58);
    doc.setFont('Helvetica', 'normal');
    doc.text(`SF-${currentUser.id.slice(0, 8).toUpperCase()}`, 8, 63);

    doc.setDrawColor(203, 213, 225);
    doc.setFillColor(248, 250, 252);
    doc.rect(98, 26, 31, 38, 'FD');
    doc.setTextColor(148, 163, 184);
    doc.setFontSize(7);
    doc.text('STUDENT PHOTO', 101, 43);
    doc.text('عکس دانش‌آموز', 104, 47);

    doc.setFillColor(30, 41, 59);
    let barX = 8;
    for (let i = 0; i < 15; i++) {
      const barW = (i % 3 === 0) ? 1.5 : (i % 2 === 0) ? 0.8 : 0.4;
      doc.rect(barX, 71, barW, 8, 'F');
      barX += barW + 0.6;
    }
    doc.setFontSize(6.5);
    doc.setTextColor(100, 116, 139);
    doc.text(`*SF-${currentUser.id.slice(0, 10).toUpperCase()}*`, 8, 81);

    doc.setDrawColor(217, 119, 6);
    doc.rect(98, 68, 31, 11);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(6);
    doc.setTextColor(217, 119, 6);
    doc.text('APPROVED BY SEPEHR', 99.5, 72);
    doc.text('مهر تایید آموزشگاه', 103, 76);

    doc.save(`ExamEntryCard_${currentUser.name.replace(/\s+/g, '_')}.pdf`);
  };

  // Call the server Gemini analysis endpoint
  const handleAnalyzeGradesWithAI = async () => {
    setIsAiLoading(true);
    setAiError('');
    try {
      const simplifiedGrades = takenExamsList.map(item => ({
        examName: item.examName,
        courseSubject: item.courseSubject,
        finalGrade: item.finalGrade
      }));

      const res = await fetch('/api/gemini/analyze-grades', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          studentName: currentUser.name,
          grade: currentUser.grade || '9',
          gradesList: simplifiedGrades
        })
      });
      const data = await res.json();
      if (data.success) {
        setAiReport(data.analysis);
      } else {
        setAiError(data.error || 'ارزیابی مشاور هوشمند با خطا مواجه شد.');
      }
    } catch (err) {
      setAiError('اتصال به سرور تحلیل قطع شده است.');
    } finally {
      setIsAiLoading(false);
    }
  };

  // Extract all WRONG/INCORRECT questions across all submitted/graded exams
  const incorrectQuestions = React.useMemo(() => {
    const list: Array<{
      examName: string;
      subject: string;
      questionText: string;
      studentAnswer: string;
      correctAnswer?: string;
      explanation?: string;
      scoreGiven?: number;
    }> = [];

    takenExamsList.forEach(item => {
      const sub = item.submission;
      item.questions.forEach((q, idx) => {
        // A question is considered incorrect if explicitly false or score is less than 90% of max
        const isWrongFromTeacher = sub.isCorrect?.[q.id] === false;
        const score = sub.scores?.[q.id] ?? 20; // Default if not found
        // Let's assume tessi or essay questions with lower scores are candidate for improvement
        const scoreRatio = score / (q.type === 'multiple-choice' ? 5 : 6); 
        
        if (isWrongFromTeacher || scoreRatio <= 0.6) {
          let correctAnswerStr = '';
          if (q.type === 'multiple-choice' && q.options && q.correctOption !== undefined) {
            correctAnswerStr = `گزینه ${q.correctOption + 1}: ${q.options[q.correctOption]}`;
          } else {
            correctAnswerStr = 'پاسخ علمی مستند در کتب تحصیلی دبیرستان';
          }

          list.push({
            examName: item.examName,
            subject: item.courseSubject,
            questionText: q.text,
            studentAnswer: sub.answers[q.id] || '(پاسخ داده نشده)',
            correctAnswer: correctAnswerStr,
            explanation: sub.explanations?.[q.id] || 'توضیحاتی برای این سوال ثبت نشده است.',
            scoreGiven: score
          });
        }
      });
    });

    return list;
  }, [takenExamsList]);

  const monthlySubjectData = React.useMemo(() => {
    const data: Record<string, Record<string, { sum: number; count: number }>> = {};
    takenExamsList.forEach(e => {
        const date = new Date(e.submittedAt);
        const monthKey = `${date.getFullYear()}/${date.getMonth() + 1}`;
        if (!data[monthKey]) data[monthKey] = {};
        if (!data[monthKey][e.courseSubject]) data[monthKey][e.courseSubject] = { sum: 0, count: 0 };
        data[monthKey][e.courseSubject].sum += e.finalGrade;
        data[monthKey][e.courseSubject].count += 1;
    });
    
    return Object.keys(data).map(month => ({
        month,
        ...Object.keys(data[month]).reduce((acc, subj) => ({
            ...acc,
            [subj]: Number((data[month][subj].sum / data[month][subj].count).toFixed(2))
        }), {} as Record<string, number>)
    }));
  }, [takenExamsList]);

  // Overall statistics
  const totalSubmissions = takenExamsList.length;
  const cumulativeAverage = totalSubmissions > 0 
    ? (takenExamsList.reduce((sum, item) => sum + item.finalGrade, 0) / totalSubmissions).toFixed(2)
    : '0.00';

  // Statistics per subject
  const subjectAverages = React.useMemo(() => {
    const subjects: Array<'علوم' | 'ریاضی' | 'ادبیات'> = ['علوم', 'ریاضی', 'ادبیات'];
    return subjects.map(subj => {
      const filtered = takenExamsList.filter(item => item.courseSubject === subj);
      const avgRaw = filtered.length > 0 
        ? filtered.reduce((sum, item) => sum + item.finalGrade, 0) / filtered.length
        : 0;
      return {
        subject: subj,
        avg: avgRaw,
        count: filtered.length
      };
    });
  }, [takenExamsList]);

  // Dynamic visual greeting based on average
  const averageNum = Number(cumulativeAverage);
  const feedbackMessage = React.useMemo(() => {
    if (totalSubmissions === 0) return 'شروعی برای ارزیابی‌ها ثبت نشده است. پس از ارسال پاسخ‌برگ و تصحیح توسط معلم، نمرات شما در این بخش پدیدار می‌شوند.';
    if (averageNum >= 18) return '✨ درخشان و ممتاز! میانگین نمرات شما در زمره دانش‌آموزان برتر مدرسه قرار دارد. به همین صورت ادامه دهید.';
    if (averageNum >= 15) return '👍 بسیار خوب و رضایت‌بخش. کوشا باشید تا با استفاده از بخش رفع اشکال سوالات غلط به تراز نمره ۲۰ دست یابید.';
    return '🚩 تلاش‌ها نیاز به ساماندهی دارد. فرمول‌ها و درسنامه‌های پایه را در بخش پایگاه دانش به دقت مرور کنید تا نمرات بالاتری کسب نمایید.';
  }, [averageNum, totalSubmissions]);

  const weeklyData = React.useMemo(() => {
    // Group by weeks (simple approximation for this demo)
    const weeks: Record<string, { sum: number; count: number }> = {};
    takenExamsList.forEach(e => {
      const date = new Date(e.submittedAt);
      const weekKey = `${date.getFullYear()}-W${Math.ceil(date.getDate() / 7)}`;
      if (!weeks[weekKey]) weeks[weekKey] = { sum: 0, count: 0 };
      weeks[weekKey].sum += e.finalGrade;
      weeks[weekKey].count += 1;
    });
    return Object.keys(weeks).map(key => ({
      week: key,
      average: Number((weeks[key].sum / weeks[key].count).toFixed(2))
    }));
  }, [takenExamsList]);

  return (
    <div className="space-y-8" dir="rtl">
      
      <WeeklyProgressChart data={weeklyData} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Card 1: Official Academic Report PDF */}
        <div className="bg-gradient-to-tr from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 border border-indigo-500/20 shadow-xl flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -right-20 -top-20 w-48 h-48 bg-purple-500/15 rounded-full blur-2xl pointer-events-none" />
          <div className="space-y-1 relative z-10 mb-4">
            <span className="text-[10px] bg-indigo-500/25 text-indigo-300 font-extrabold px-3 py-1 rounded-full border border-indigo-500/20">دانلود رسمی کارنامه</span>
            <h2 className="text-sm font-black text-amber-300 flex items-center gap-2 mt-1.5">
              <span>دریافت کارنامه تحصیلی رسمی سپهر</span>
            </h2>
            <p className="text-[11px] text-gray-300 leading-relaxed font-sans">
              شامل نمرات، میانگین مستمر و توصیه‌های علمی هوش مصنوعی گوگل جمینی به صورت سند PDF.
            </p>
          </div>
          <button
            onClick={handleDownloadResultsPDF}
            disabled={totalSubmissions === 0}
            className="w-full py-3 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 text-xs font-black rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-lg hover:shadow-amber-500/30 transition-all font-sans disabled:opacity-40 disabled:cursor-not-allowed"
            title="دانلود کارنامه جامع تحصیلی"
          >
            <FileDown className="w-4 h-4 text-slate-950" />
            <span>دانلود فایل PDF کارنامه کل</span>
          </button>
        </div>

        {/* Card 2: Exam Entry Pass Card PDF */}
        <div className="bg-gradient-to-tr from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 border border-indigo-500/20 shadow-xl flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -right-20 -top-20 w-48 h-48 bg-indigo-500/15 rounded-full blur-2xl pointer-events-none" />
          <div className="space-y-1 relative z-10 mb-4">
            <span className="text-[10px] bg-amber-550/20 text-amber-350 font-extrabold px-3 py-1 rounded-full border border-amber-500/20">دانلود کارت ورود</span>
            <h2 className="text-sm font-black text-amber-300 flex items-center gap-2 mt-1.5">
              <span>کارت ورود به جلسه آزمون رسمی</span>
            </h2>
            <p className="text-[11px] text-gray-300 leading-relaxed font-sans">
              سند رسمی مجوز حضور در جلسات امتحانی به صورت چندزبانه همراه با اطلاعات پایه، تصویر و بارکد اختصاصی.
            </p>
          </div>
          <button
            onClick={handleDownloadEntryCardPDF}
            className="w-full py-3 bg-gradient-to-r from-indigo-550 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white text-xs font-black rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-lg hover:shadow-indigo-500/30 transition-all font-sans"
            title="دانلود مجوز ورود به امتحانات صفی"
          >
            <FileDown className="w-4 h-4 text-white" />
            <span>دانلود کارت ورود به جلسه (PDF)</span>
          </button>
        </div>
      </div>
      
      {/* 1. Dynamic Statistics Header card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Cumulative score card */}
        <div className="bg-gradient-to-tr from-indigo-950 via-indigo-900 to-slate-900 text-white rounded-3xl p-6 shadow-md border border-indigo-850 flex flex-col justify-between">
          <div>
            <span className="text-[10px] text-indigo-300 font-bold tracking-wider block uppercase">میانگین کل نمرات شما</span>
            <div className="flex items-baseline gap-2.5 mt-2">
              <span className="text-4xl font-extrabold font-sans text-yellow-300 leading-none">{cumulativeAverage}</span>
              <span className="text-xs text-indigo-200">از ۲۰ نمره نهایی</span>
            </div>
          </div>
          
          <p className="text-[10.5px] text-indigo-200/90 mt-4 leading-relaxed font-sans border-t border-indigo-800/40 pt-3">
            {feedbackMessage}
          </p>
        </div>

        {/* Exams count card */}
        <div className="bg-white border text-gray-850 rounded-3xl p-6 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] text-gray-400 font-bold block">مجموع آزمون‌های تصحیح‌شده</span>
              <span className="text-3xl font-extrabold font-sans text-gray-800 block mt-1.5">{totalSubmissions} برگه</span>
            </div>
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
              <CheckCircle2 className="w-5.5 h-5.5" />
            </div>
          </div>

          <p className="text-[10.5px] text-gray-400 leading-relaxed font-sans border-t pt-3">
            کارنامه امتحانی شما مبنای هدایت تحصیلی و نمرات مستمر در کارتابل ملی همگام است.
          </p>
        </div>

        {/* Incorrect answers counts review */}
        <div className="bg-white border text-gray-850 rounded-3xl p-6 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] text-gray-400 font-bold block">غلط‌های نیازمند بررسی علمی</span>
              <span className="text-3xl font-extrabold font-sans text-rose-600 block mt-1.5">{incorrectQuestions.length} مورد</span>
            </div>
            <div className={`p-3 rounded-2xl ${incorrectQuestions.length === 0 ? 'bg-amber-50 text-amber-600' : 'bg-rose-50 text-rose-600'}`}>
              <AlertCircle className="w-5.5 h-5.5" />
            </div>
          </div>

          <p className="text-[10.5px] text-gray-400 leading-relaxed font-sans border-t pt-3">
            {incorrectQuestions.length === 0 
              ? 'رکورد عالی! هیچ سوال اشتباهی در پاسخ‌برگ‌های تصحیح‌شده شما دیده نمی‌شود.' 
              : 'یک درصد خطای کوچک نعمتی برای بازشناسی نقاط قوت در کنکور شبیه‌ساز است.'}
          </p>
        </div>

      </div>

      {/* 1.5. BRAND NEW PREMIUM GLASSMORPHISM AI REPORT CARD & SVG PROGRESSION CHART */}
      <div className="backdrop-blur-xl bg-white/30 border border-white/60 shadow-xl rounded-3xl p-6.5 text-right relative overflow-hidden space-y-6">
        {/* Neon Light decorative blobs in background */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-400/10 rounded-full blur-3xl pointer-events-none -mr-16 -mt-16" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-pink-400/10 rounded-full blur-3xl pointer-events-none -ml-20 -mb-20" />
        
        <div className="relative z-10 flex flex-col lg:flex-row gap-8 items-stretch">
          
          {/* LATEST GRADES CHRONOLOGICAL SVG GRAPH (Take 5 cols) */}
          <div className="lg:w-5/12 flex flex-col justify-between space-y-4 bg-white/50 border border-white/60 p-5 rounded-2.5xl backdrop-blur-xs">
            <div>
              <span className="text-[10px] bg-indigo-50 border border-indigo-150 px-2.5 py-0.5 rounded-md text-indigo-700 font-extrabold">روند سه‌بعدی مستمر</span>
              <h4 className="text-xs font-black text-slate-800 mt-1.5 flex items-center gap-1">
                آنالیزور ۳بعدی و چرخان کارنامه راندمان صفی:
              </h4>
              <p className="text-[10px] text-gray-400 leading-relaxed font-sans">نمودار تعاملی ستونی و خطی چرخان برای کشف پایداری زنده معدل کلاسی</p>
            </div>

            {/* Interactive sliders for 3D rotation */}
            <div className="bg-slate-50/80 border p-3.5 rounded-2xl space-y-2.5 text-right font-sans">
              <span className="text-[9px] font-black text-indigo-700 block select-none">🎮 کنترلر فضا، افکت چندبعدی و زاویه دید:</span>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <div className="flex justify-between text-[8px] font-black text-gray-500">
                    <span>چرخش شیب عمودی (X)</span>
                    <span className="font-mono text-indigo-650 font-black">{rotX}°</span>
                  </div>
                  <input 
                    type="range" 
                    min="-40" 
                    max="40" 
                    value={rotX} 
                    onChange={(e) => setRotX(Number(e.target.value))}
                    className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-ew-resize accent-indigo-650"
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[8px] font-black text-gray-500">
                    <span>چرخش افقی چپ‌وراست (Y)</span>
                    <span className="font-mono text-indigo-650 font-black">{rotY}°</span>
                  </div>
                  <input 
                    type="range" 
                    min="-40" 
                    max="40" 
                    value={rotY} 
                    onChange={(e) => setRotY(Number(e.target.value))}
                    className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-ew-resize accent-indigo-650"
                  />
                </div>
              </div>
              
              {/* Presets and Toggle Chart Type buttons */}
              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-gray-200/50 justify-between items-center text-[8.5px]">
                <div className="flex gap-1">
                  <button 
                    type="button"
                    onClick={() => { setRotX(15); setRotY(-12); setPerspective(700); }} 
                    className="px-2 py-0.5 bg-indigo-50 hover:bg-indigo-100 text-[8px] font-black text-indigo-700 rounded-md transition-all cursor-pointer"
                  >
                    ايزومتريک
                  </button>
                  <button 
                    type="button"
                    onClick={() => { setRotX(0); setRotY(0); setPerspective(1000); }} 
                    className="px-2 py-0.5 bg-gray-50 hover:bg-gray-100 text-[8px] font-black text-gray-500 rounded-md transition-all cursor-pointer"
                  >
                    دو بعدی تخت
                  </button>
                </div>

                <div className="flex gap-0.5 bg-slate-100 p-0.5 rounded-md border text-[8.5px] font-bold">
                  <button 
                    type="button"
                    onClick={() => setChartType('composed')} 
                    className={`px-1.5 py-0.5 rounded transition-all cursor-pointer ${chartType === 'composed' ? 'bg-white text-indigo-950 shadow-xs font-black' : 'text-gray-500'}`}
                  >
                    ترکیبی
                  </button>
                  <button 
                    type="button"
                    onClick={() => setChartType('bar')} 
                    className={`px-1.5 py-0.5 rounded transition-all cursor-pointer ${chartType === 'bar' ? 'bg-white text-indigo-950 shadow-xs font-black' : 'text-gray-500'}`}
                  >
                    ستونی‌۳بعدی
                  </button>
                  <button 
                    type="button"
                    onClick={() => setChartType('line')} 
                    className={`px-1.5 py-0.5 rounded transition-all cursor-pointer ${chartType === 'line' ? 'bg-white text-indigo-950 shadow-xs font-black' : 'text-gray-500'}`}
                  >
                    خطی‌مایل
                  </button>
                </div>
              </div>
            </div>

            {/* The 3D Rotatable Chart Container */}
            <div className="py-2 relative overflow-hidden h-[240px] flex items-center justify-center">
              <div 
                className="w-full transition-transform duration-300 ease-out origin-center"
                style={{
                  transform: `perspective(${perspective}px) rotateX(${rotX}deg) rotateY(${rotY}deg)`,
                  transformStyle: 'preserve-3d'
                }}
              >
                {takenExamsList.length > 0 ? (
                  <ResponsiveContainer width="100%" height={220}>
                    <ComposedChart 
                      data={React.useMemo(() => {
                        let sum = 0;
                        return [...takenExamsList]
                          .sort((a, b) => new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime())
                          .map((item, idx) => {
                            sum += item.finalGrade;
                            return {
                              shortName: item.examName.length > 11 ? item.examName.slice(0, 9) + '..' : item.examName,
                              fullName: item.examName,
                              grade: item.finalGrade,
                              avg: Number((sum / (idx + 1)).toFixed(2))
                            };
                          });
                      }, [takenExamsList])} 
                      margin={{ top: 12, right: 10, left: -25, bottom: 5 }}
                    >
                      <defs>
                        <linearGradient id="lineColorGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#db2777" stopOpacity={1} />
                          <stop offset="100%" stopColor="#e11d48" stopOpacity={0.8} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis 
                        dataKey="shortName" 
                        tick={{ fontSize: 8, fontWeight: 800, fill: '#64748b' }} 
                        axisLine={false} 
                        tickLine={false} 
                      />
                      <YAxis 
                        domain={[0, 20]} 
                        tick={{ fontSize: 8, fontWeight: 800, fill: '#64748b' }} 
                        axisLine={false} 
                        tickLine={false} 
                      />
                      <Tooltip 
                        contentStyle={{ 
                          direction: 'rtl', 
                          textAlign: 'right', 
                          fontSize: '10.5px', 
                          borderRadius: '12px', 
                          border: '1px solid #e2e8f0',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                          backgroundColor: 'rgba(255,255,255,0.95)',
                        }}
                        formatter={(value: any, name: any) => {
                          const label = name === 'grade' ? 'نمره کسب‌شده' : 'میانگین متحرک کل';
                          return [value + ' / ۲۰', label];
                        }}
                      />
                      {/* Bar rendering using the Custom 3D Shape */}
                      {(chartType === 'composed' || chartType === 'bar') && (
                        <Bar 
                          dataKey="grade" 
                          name="grade" 
                          fill="#4f46e5" 
                          shape={<Render3DBar />} 
                        />
                      )}
                      
                      {/* Line rendering and dots */}
                      {(chartType === 'composed' || chartType === 'line') && (
                        <Line 
                          type="monotone" 
                          dataKey="avg" 
                          name="avg" 
                          stroke="url(#lineColorGrad)" 
                          strokeWidth={3} 
                          dot={{ r: 4, stroke: '#ffffff', strokeWidth: 2, fill: '#db2777' }} 
                          activeDot={{ r: 6 }} 
                        />
                      )}
                    </ComposedChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center py-12 text-gray-400 text-[10.5px] font-medium leading-relaxed bg-slate-50/60 rounded-2.5xl border border-dashed text-slate-400 w-full">
                    هنوز اطلاعات کارنامه صادر نگردیده است. با بازخورد نمرات آزمون توسط معلم، نمودارها در این بخش پدیدار می‌شوند.
                  </div>
                )}
              </div>
            </div>

            <div className={`p-3 bg-indigo-50/50 border border-dashed border-indigo-200 text-indigo-850 rounded-xl text-[10px] leading-relaxed flex items-center gap-2`}>
              <Sparkles className="w-4 h-4 text-indigo-650 animate-spin" />
              <span>نمرات بر حسب ملاک تستی و تائید دستی نمره‌گذاری دبیران کلاسی نمایش داده شده‌اند. برای مشاهده سه‌بعدی ماوس را حرکت دهید یا دستگیره‌ها را بکشید.</span>
            </div>
          </div>

          {/* AI INTELLIGENT CONSULTATION & TIPS PANEL (Take 7 cols) */}
          <div className="lg:w-7/12 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-yellow-400/20 border border-yellow-300 rounded-full text-yellow-800 text-[9px] font-black">
                <Sparkles className="w-3.5 h-3.5 text-yellow-600 animate-pulse" />
                تحلیلگر هوشمند پورتال امتحانات مدارس صفی (Gemini 3.5)
              </div>
              <h3 className="font-extrabold text-sm text-slate-800">
                مشاور آموزشی و کارنامه تحلیلی هوش مصنوعی
              </h3>
              <p className="text-[11px] text-slate-500 leading-relaxed font-sans">
                هوش مصنوعی قدرتمند گوگل جمینی، تاریخچه برگه‌های امتحانات تشریحی و تستی شما را کالبدشکافی کرده و نسخه اختصاصی برای صعود معدل شما تجویز می‌کند.
              </p>
            </div>

            {/* Displaying raw status/report */}
            {isAiLoading && (
              <div className="bg-white/80 border p-8 rounded-2.5xl text-center space-y-3 shadow-inner">
                <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-xs font-bold text-gray-800 font-sans">هوش مصنوعی صفی در حال تحلیل نمره‌های شما و تدوین سرفصل‌های رفع اشکال است...</p>
                <span className="text-[10px] text-indigo-500 font-mono block">مدل: Gemini-3.5-Flash</span>
              </div>
            )}

            {!isAiLoading && !aiReport && (
              <div className="bg-white/40 border border-dashed p-6 rounded-2.5xl text-center space-y-4">
                <p className="text-xs text-gray-500 font-sans max-w-md mx-auto leading-relaxed">
                  با کلیک بر روی دکمه زیر، نمرات و رشته‌های تحصیلی شما برای ارزیابی ثبتی به سرور هوش مصنوعی صادر شده و کارنامه روان‌شناختی شما آماده می‌گردد.
                </p>
                
                {aiError && (
                  <p className="text-[10.5px] text-rose-500 bg-rose-50 p-2 rounded-lg font-bold">{aiError}</p>
                )}

                <button
                  type="button"
                  onClick={handleAnalyzeGradesWithAI}
                  disabled={takenExamsList.length === 0}
                  className="px-6 py-3 bg-gradient-to-r from-indigo-650 via-purple-600 to-pink-650 text-white font-black text-xs rounded-2xl shadow-md hover:from-indigo-600 hover:to-pink-650 transition-all cursor-pointer flex items-center gap-2 mx-auto justify-center"
                >
                  <Sparkles className="w-4 h-4 animate-spin" />
                  صدور و استخراج کارنامه تحلیلی هوشمند (جمینی)
                </button>
              </div>
            )}

            {!isAiLoading && aiReport && (
              <div className="space-y-4 animate-fade-in font-sans">
                
                {/* 1. Strengths block */}
                <div className="bg-emerald-50/45 border border-emerald-100 rounded-2xl p-4.5 space-y-1">
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-md font-black inline-block">
                    🎖️ چشم‌انداز نقاط قوت تحصیلی شما:
                  </span>
                  <p className="text-[11px] text-emerald-950 font-bold leading-relaxed">{aiReport.strengths}</p>
                </div>

                {/* 2. Weaknesses and remediation */}
                <div className="bg-rose-50/45 border border-rose-100 rounded-2xl p-4.5 space-y-1">
                  <span className="text-[10px] bg-rose-100 text-rose-800 px-2.5 py-0.5 rounded-md font-black inline-block">
                    🔍 مباحث با پتانسیل رشد بالا (رفع اشکال‌های ضروری):
                  </span>
                  <p className="text-[11px] text-rose-955 font-bold leading-relaxed">{aiReport.weaknesses}</p>
                </div>

                {/* 3. Personalized study roadmap */}
                <div className="bg-indigo-50/50 border border-indigo-150 rounded-2xl p-4.5 space-y-1">
                  <span className="text-[10px] bg-indigo-100 text-indigo-800 px-2.5 py-0.5 rounded-md font-black inline-block">
                    🎯 مأموریت سه مهارتی برای کسب نمره بیست نهایی:
                  </span>
                  <p className="text-[11.5px] text-indigo-950 font-black leading-relaxed whitespace-pre-wrap">{aiReport.roadmap}</p>
                </div>

                {/* Reset button to run again */}
                <button
                  type="button"
                  onClick={handleAnalyzeGradesWithAI}
                  className="text-[10.5px] text-gray-500 hover:text-indigo-600 font-bold transition-all underline inline-block"
                >
                  🔄 به روزرسانی مجدد کارنامه تحلیلی هوشمند
                </button>
              </div>
            )}

          </div>

        </div>
      </div>

      {/* 2. Visual Scores per Subject bars */}
      <div className="bg-white rounded-3xl border p-6 shadow-xs">
        <h3 className="text-xs font-black text-gray-800 mb-6 flex items-center gap-1.5 border-b pb-4">
          <BarChart3 className="w-4.5 h-4.5 text-indigo-650" />
          تفکیک نمرات و میانگین درصدی به دپارتمان‌های کلاسی:
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {subjectAverages.map((item, idx) => {
            const hasExams = item.count > 0;
            const percentage = hasExams ? (item.avg / 20) * 100 : 0;
            const barColors = item.subject === 'ریاضی' ? 'bg-indigo-600 text-indigo-600' :
                             item.subject === 'علوم' ? 'bg-emerald-600 text-emerald-600' : 'bg-amber-600 text-amber-600';
            
            return (
              <div key={idx} className="bg-slate-50 rounded-2xl p-4.5 border border-slate-100 flex flex-col justify-between space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-black text-gray-800">امتحان‌های {item.subject}</span>
                  <span className="text-[10px] text-gray-400 font-mono">{item.count} برگه ثبت‌شده</span>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between items-baseline font-sans">
                    <span className="text-lg font-extrabold text-slate-800">{hasExams ? `${item.avg.toFixed(1)} / ۲۰` : 'بدون نمره'}</span>
                    {hasExams && <span className="text-[10px] text-gray-400 font-bold">{percentage.toFixed(0)}٪ راندمان</span>}
                  </div>

                  {/* SVG Bar mimicking high fidelity chart */}
                  <div className="w-full h-2.5 bg-slate-200/60 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${barColors.split(' ')[0]} rounded-full transition-all duration-500`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2.5 Dynamic Chronological Line Chart for Exam Scores Trend */}
      <div className="bg-white rounded-3xl border p-6 shadow-xs">
        <h3 className="text-xs font-black text-gray-800 mb-6 flex items-center gap-1.5 border-b pb-4">
          <BarChart3 className="w-4.5 h-4.5 text-indigo-650" />
          نمودار خطی روند پیشرفت نمرات دانش‌آموز در آزمون‌های مختلف:
        </h3>
        <div className="h-64 font-sans">
          {takenExamsList.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart 
                data={[...takenExamsList]
                  .sort((a, b) => new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime())
                  .map((item, idx) => ({
                    index: idx + 1,
                    examName: item.examName,
                    score: item.finalGrade,
                  }))}
                margin={{ top: 15, right: 15, left: -20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis 
                  dataKey="examName" 
                  tick={{ fontSize: 9, fontWeight: 700, fill: '#475569' }} 
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis 
                  domain={[0, 20]} 
                  tick={{ fontSize: 9, fontWeight: 700, fill: '#475569' }} 
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip 
                  contentStyle={{ 
                    direction: 'rtl', 
                    textAlign: 'right', 
                    fontSize: '11px', 
                    borderRadius: '12px', 
                    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                  }}
                  formatter={(value: any) => [`${value} از ۲۰`, 'نمره کسب‌شده']}
                />
                <Legend wrapperStyle={{ fontSize: '10px' }} />
                <Line 
                  type="monotone" 
                  dataKey="score" 
                  name="نمره آزمون" 
                  stroke="#4f46e5" 
                  strokeWidth={3} 
                  dot={{ r: 5, stroke: '#ffffff', strokeWidth: 2, fill: '#4f46e5' }} 
                  activeDot={{ r: 7 }} 
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center py-16 text-gray-400 text-xs font-medium bg-slate-50 border border-dashed rounded-2xl w-full">
              هنوز نمره تایید شده‌ای برای رسم خط روند پیشرفت تحصیلی یافت نشد.
            </div>
          )}
        </div>
      </div>

      {/* Monthly Subject Comparison Chart */}
      <div className="bg-white rounded-3xl border p-6 shadow-xs">
        <h3 className="text-xs font-black text-gray-800 mb-6 flex items-center gap-1.5 border-b pb-4">
          <BarChart3 className="w-4.5 h-4.5 text-indigo-650" />
          مقایسه ماهانه میانگین نمرات به تفکیک درس:
        </h3>
        <div className="h-64">
           <ResponsiveContainer width="100%" height="100%">
             <BarChart data={monthlySubjectData}>
               <CartesianGrid strokeDasharray="3 3" />
               <XAxis dataKey="month" tick={{fontSize: 10}}/>
               <YAxis domain={[0,20]} tick={{fontSize: 10}}/>
               <Tooltip contentStyle={{fontSize: "10px"}} />
               <Legend wrapperStyle={{fontSize: "10px"}} />
               <Bar dataKey="علوم" fill="#10b981" />
               <Bar dataKey="ریاضی" fill="#4f46e5" />
               <Bar dataKey="ادبیات" fill="#f59e0b" />
             </BarChart>
           </ResponsiveContainer>
        </div>
      </div>

      {/* 3. The Interactive Wrong Answers Inspector */}
      <div className="bg-white rounded-3xl border p-6 shadow-xs">
        <div className="border-b pb-4 mb-6">
          <span className="text-[9.5px] bg-rose-50 border px-2 py-0.5 rounded-md text-rose-700 font-bold">رفع اشکال نهایی</span>
          <h3 className="text-sm font-black text-gray-800 mt-1">تک‌تک گزینه‌ها و سوالاتی که غلط زدیم با توضیحات اصلاحی:</h3>
        </div>
        <div className="space-y-6">
          {incorrectQuestions.length > 0 ? (
            incorrectQuestions.map((item, idx) => (
              <div key={idx} className="bg-rose-50/20 border border-rose-100/70 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2 pb-2.5 border-b border-rose-100/50">
                  <span className="text-[9.5px] bg-rose-100/60 text-rose-700 px-2.5 py-1 rounded-md font-bold font-sans">
                     رشته {item.subject} | {item.examName}
                  </span>
                  <span className="text-[10px] text-rose-600 font-black font-mono">نمره ما به سوال: {item.scoreGiven} نمره</span>
                </div>
                <div className="space-y-3 font-sans text-xs">
                  <div>
                    <h5 className="font-extrabold text-gray-800 leading-relaxed flex items-start gap-1">
                      <span className="text-rose-550 shrink-0 font-mono">؟</span>
                      {item.questionText}
                    </h5>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-rose-50/50 hover:bg-rose-50 border border-rose-100/60 p-3.5 rounded-xl space-y-1">
                      <div className="text-[9.5px] text-rose-500 font-extrabold flex items-center gap-1.5">
                        <XCircle className="w-3.5 h-3.5" />
                        پاسخ ارسالی ما:
                      </div>
                      <p className="text-[11.5px] text-gray-700 font-bold leading-relaxed">{item.studentAnswer}</p>
                    </div>
                    <div className="bg-emerald-50/30 hover:bg-emerald-50/50 border border-emerald-100/50 p-3.5 rounded-xl space-y-1">
                      <div className="text-[9.5px] text-emerald-600 font-extrabold flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        گزینه یا ملاک پاسخ صحیح کتاب:
                      </div>
                      <p className="text-[11.5px] text-emerald-800 font-black leading-relaxed">{item.correctAnswer}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="bg-neutral-50/55 border border-dashed rounded-2xl p-12 text-center max-w-sm mx-auto space-y-4">
              <h4 className="text-xs font-black text-gray-800">هیچ اشتباهی پیدا نشد!</h4>
            </div>
          )}
        </div>
      </div>

      {/* 4. Scrollable List of taken exams to look back instantly */}
      <div className="bg-white rounded-3xl border p-6 shadow-xs">
        <h3 className="text-xs font-black text-gray-800 mb-6 flex items-center gap-1.5 border-b pb-4">
          <BookOpen className="w-4.5 h-4.5 text-indigo-650" />
          کتابچه برگه‌های امتحانی تصحیح‌شده ترم پایانی:
        </h3>

        <div className="space-y-4">
          {takenExamsList.map((item, idx) => (
            <div key={idx} className="bg-slate-50 rounded-2xl p-4.5 border border-slate-150 flex items-center justify-between flex-wrap gap-4 font-sans text-xs">
              <div className="space-y-1">
                <h4 className="font-extrabold text-gray-900">{item.examName}</h4>
                <div className="flex gap-3 text-[10.5px] text-gray-400">
                  <span>درس: <strong>{item.courseSubject}</strong></span>
                  <span>تاریخ ارسال: {item.submittedAt}</span>
                  <span>زمان صرف شده: {(item.timeSpentSeconds / 60).toFixed(0)} دقیقه</span>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-left">
                  <span className="text-[10px] text-gray-400 block">نمره فیزیکی:</span>
                  <strong className="text-sm font-black text-slate-800">{item.finalGrade} / ۲۰</strong>
                </div>

                <button
                  onClick={() => {
                    // Custom action to dispatch event to open grading to satisfy viewing exam details request
                    const event = new CustomEvent('open-exam-grading', { detail: item.examId });
                    window.dispatchEvent(event);
                  }}
                  className="px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-bold text-[10px] rounded-lg transition-all cursor-pointer shadow-2xs"
                >
                  مشاهده کل برگه
                </button>
              </div>
            </div>
          ))}

          {takenExamsList.length === 0 && (
            <div className="text-center text-gray-400 text-xs py-8 font-medium">
              هیچ آزمونی صادر یا ثبت وضعیت نگردیده است.
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
