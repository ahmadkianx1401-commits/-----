/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 * 
 * Reusable PDF Report and Scorecard Printable Engine for Safi Portal.
 * Uses a clean hidden iframe print-rendering standard to output vector-perfect reports.
 */

import { Exam, StudentSubmission } from '../types';

export function printSubmissionToPDF(exam: Exam, sub: StudentSubmission) {
  const iframeId = 'safi-pdf-print-sandbox-iframe';
  
  // Clean up any old print iframe first
  const existing = document.getElementById(iframeId);
  if (existing) {
    existing.remove();
  }

  const iframe = document.createElement('iframe');
  iframe.id = iframeId;
  iframe.style.position = 'fixed';
  iframe.style.bottom = '0';
  iframe.style.right = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = 'none';
  iframe.style.pointerEvents = 'none';
  iframe.style.zIndex = '-9999';

  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document || iframe.contentDocument;
  if (!doc) {
    alert('⚠️ موتور چاپگر مرورگر در این ابزارک محدود شده است.');
    return;
  }

  // Calculate stats
  const totalQuestions = exam.questions?.length || 0;
  let correctCount = 0;
  let wrongCount = 0;
  let omittedCount = 0;

  exam.questions.forEach(q => {
    const studentAns = sub.answers[q.id] || '';
    if (!studentAns) {
      omittedCount++;
    } else if (sub.isCorrect?.[q.id] === true) {
      correctCount++;
    } else {
      wrongCount++;
    }
  });

  const timeMin = sub.timeSpentSeconds ? Math.floor(sub.timeSpentSeconds / 60) : 0;
  const timeSec = sub.timeSpentSeconds ? sub.timeSpentSeconds % 60 : 0;

  // Build beautiful descriptive Persian scorecard HTML
  const printHtml = `
    <!DOCTYPE html>
    <html dir="rtl" lang="fa">
    <head>
      <meta charset="UTF-8">
      <title>کارنامه آزمون ${exam.name} - ${sub.studentName}</title>
      <style>
        @page {
          size: A4;
          margin: 15mm;
        }
        body {
          font-family: inherit, Tahoma, 'Segoe UI', Arial, sans-serif;
          background: #ffffff;
          color: #1e293b;
          direction: rtl;
          margin: 0;
          padding: 0;
          font-size: 11px;
          line-height: 1.5;
        }
        .container {
          border: 4px double #1e3a8a;
          padding: 20px;
          border-radius: 8px;
          min-height: 270mm;
          box-sizing: border-box;
          position: relative;
        }
        .header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 2px solid #2563eb;
          padding-bottom: 12px;
          margin-bottom: 20px;
        }
        .header-meta {
          text-align: right;
          width: 30%;
        }
        .header-meta p {
          margin: 3px 0;
          color: #475569;
        }
        .header-center {
          text-align: center;
          width: 40%;
        }
        .header-center h1 {
          font-size: 15px;
          font-weight: 900;
          margin: 0 0 5px 0;
          color: #1e3a8a;
        }
        .header-center p {
          font-size: 10px;
          color: #64748b;
          margin: 0;
          font-weight: bold;
        }
        .header-emblem {
          text-align: left;
          width: 30%;
        }
        .header-emblem img {
          max-height: 45px;
        }
        .emblem-placeholder {
          font-size: 8px;
          color: #94a3b8;
          border: 1px dashed #cbd5e1;
          padding: 6px;
          display: inline-block;
          border-radius: 4px;
        }
        .info-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          padding: 12px 15px;
          margin-bottom: 20px;
        }
        .info-item {
          display: flex;
          justify-content: space-between;
          border-bottom: 1px dashed #e2e8f0;
          padding-bottom: 4px;
        }
        .info-item:last-child, .info-item:nth-last-child(2) {
          border-bottom: none;
        }
        .info-label {
          color: #64748b;
          font-weight: bold;
        }
        .info-value {
          font-weight: 800;
          color: #0f172a;
        }
        .summary-dashboard {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr 1.3fr;
          gap: 12px;
          margin-bottom: 20px;
        }
        .stat-card {
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          padding: 10px;
          text-align: center;
          background: #ffffff;
        }
        .stat-title {
          font-size: 9px;
          color: #64748b;
          display: block;
          margin-bottom: 4px;
        }
        .stat-number {
          font-size: 16px;
          font-weight: 900;
          color: #1e293b;
        }
        .stat-card.grade-stat {
          border-color: #34d399;
          background: #f0fdf4;
        }
        .stat-card.grade-stat .stat-number {
          color: #059669;
          font-size: 20px;
        }
        .section-title {
          font-size: 11px;
          font-weight: 900;
          color: #1e3a8a;
          margin: 15px 0 8px 0;
          border-right: 3px solid #2563eb;
          padding-right: 8px;
        }
        .questions-table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 25px;
        }
        .questions-table th {
          background-color: #f1f5f9;
          border: 1px solid #cbd5e1;
          color: #1e3a8a;
          padding: 8px;
          text-align: right;
          font-size: 10.5px;
        }
        .questions-table td {
          border: 1px solid #cbd5e1;
          padding: 8px;
          font-size: 10px;
          vertical-align: top;
        }
        .question-text {
          font-weight: bold;
          margin-bottom: 4px;
        }
        .student-response {
          color: #4b5563;
          margin: 4px 0;
          font-size: 9.5px;
          background: #f8fafc;
          padding: 4px 6px;
          border-radius: 4px;
        }
        .teacher-feedback {
          color: #047857;
          font-style: italic;
          margin-top: 4px;
          font-size: 9.5px;
        }
        .score-col {
          text-align: center;
          font-weight: bold;
          background: #f8fafc;
        }
        .status-badge {
          display: inline-block;
          padding: 2px 5px;
          border-radius: 4px;
          font-size: 8px;
          font-weight: bold;
        }
        .badge-success { background: #d1fae5; color: #065f46; }
        .badge-danger { background: #fee2e2; color: #991b1b; }
        .badge-warn { background: #fef3c7; color: #92400e; }
        
        .footer-signatures {
          margin-top: 50px;
          display: flex;
          justify-content: space-between;
          border-top: 1px solid #e2e8f0;
          padding-top: 20px;
        }
        .signature-box {
          text-align: center;
          width: 30%;
        }
        .signature-title {
          font-weight: bold;
          color: #475569;
          margin-bottom: 40px;
        }
        .signature-name {
          font-weight: 800;
          color: #1e293b;
        }
        .system-stamp {
          text-align: center;
          font-size: 9px;
          color: #94a3b8;
          position: absolute;
          bottom: 15px;
          left: 0;
          right: 0;
        }
      </style>
    </head>
    <body>
      <div class="container">
        
        <div class="header">
          <div class="header-meta">
            <p><strong>تاریخ گزارش:</strong> ${new Date().toLocaleDateString('fa-IR')}</p>
            <p><strong>سامانه نرم‌افزاری صفی</strong></p>
            <p><strong>ممیزی:</strong> خودکار رباتیک (+Munta)</p>
          </div>
          
          <div class="header-center">
            <h1>دبیرستان راهنمایی صفی</h1>
            <p>گزارش رسمی و کارنامه پاسخ‌برگ آزمون مستمر هماهنگ</p>
            <p style="margin-top: 3px; color: #1e3a8a;">« باسمه تعالی »</p>
          </div>
          
          <div class="header-emblem">
            <div class="emblem-placeholder">
              مهر رسمی هوشمند صفی<br>
              ★ SAFI SECURE ★
            </div>
          </div>
        </div>

        <div class="info-grid">
          <div class="info-item">
            <span class="info-label">نام دانش‌آموز:</span>
            <span class="info-value">${sub.studentName}</span>
          </div>
          <div class="info-item">
            <span class="info-label">موضوع دپارتمان آزمون:</span>
            <span class="info-value">${exam.courseSubject}</span>
          </div>
          <div class="info-item">
            <span class="info-label">عنوان آزمون کتبی:</span>
            <span class="info-value">${exam.name}</span>
          </div>
          <div class="info-item">
            <span class="info-label">پایه تحصیلی:</span>
            <span class="info-value">کلاس ${sub.grade}ام متوسطه اول</span>
          </div>
          <div class="info-item">
            <span class="info-label">دبیر سنجش‌گر:</span>
            <span class="info-value">${exam.teacherName}</span>
          </div>
          <div class="info-item">
            <span class="info-label">تاریخ تحویل پاسخبرگ:</span>
            <span class="info-value">${sub.submittedAt}</span>
          </div>
        </div>

        <div class="summary-dashboard">
          <div class="stat-card">
            <span class="stat-title">تعداد کل سوالات</span>
            <span class="stat-number">${totalQuestions} سوال</span>
          </div>
          <div class="stat-card">
            <span class="stat-title">خلاصه گزاره‌ها</span>
            <span class="stat-number" style="font-size: 12px; color:#475569;">
              ${correctCount} صحیح | ${wrongCount} غلط | ${omittedCount} بدون پاسخ
            </span>
          </div>
          <div class="stat-card">
            <span class="stat-title">مدت زمان حضور فعال</span>
            <span class="stat-number">${timeMin}m و ${timeSec}s</span>
          </div>
          <div class="stat-card grade-stat">
            <span class="stat-title" style="color: #047857; font-weight:800;">نمره نهایی برگه</span>
            <span class="stat-number">${sub.finalGrade} از ۲۰</span>
          </div>
        </div>

        <div class="section-title">بررسی تفصیلی علمی، تصحیح و نقد توصیفی دبیرخانه</div>
        
        <table class="questions-table">
          <thead>
            <tr>
              <th style="width: 7%; text-align: center;">ردیف</th>
              <th style="width: 58%;">صورت سوال و پاسخ دانش‌آموز</th>
              <th style="width: 15%; text-align: center;">وضعیت علمی</th>
              <th style="width: 10%; text-align: center;">بارم</th>
              <th style="width: 10%; text-align: center;">نمره اخذ شده</th>
            </tr>
          </thead>
          <tbody>
            ${exam.questions.map((q, idx) => {
              const studentAns = sub.answers[q.id] || '(پاسخی در سامانه ثبت نگشته است)';
              const isCorrectFlag = sub.isCorrect?.[q.id];
              const scoreObtained = sub.scores?.[q.id] !== undefined ? sub.scores[q.id] : '---';
              const comment = sub.explanations?.[q.id] || 'سنجش و نقد توصیفی توسط مصحح خودکار صادر شد.';
              
              const isOmitted = !sub.answers[q.id];
              let statusText = 'نادرست';
              let badgeClass = 'badge-danger';
              
              if (isOmitted) {
                statusText = 'بدون پاسخ';
                badgeClass = 'badge-warn';
              } else if (isCorrectFlag === true) {
                statusText = 'صحیح';
                badgeClass = 'badge-success';
              }

              let formattedAns = studentAns;
              if (q.type === 'multiple-choice' && q.options) {
                const optNum = Number(studentAns);
                formattedAns = !isNaN(optNum) && q.options[optNum] 
                  ? `گزینه انتخابی: ${q.options[optNum]}` 
                  : `گزینه ناخوانا: ${studentAns}`;
              }

              return `
                <tr>
                  <td style="text-align: center; font-weight: bold;">${idx + 1}</td>
                  <td>
                    <div class="question-text">${q.text}</div>
                    <div class="student-response">
                      <strong>پاسخ دانش‌آموز:</strong> ${formattedAns}
                    </div>
                    <div class="teacher-feedback">
                      <strong>نقد توصیفی و بازخورد:</strong> ${comment}
                    </div>
                  </td>
                  <td style="text-align: center; vertical-align: middle;">
                    <span class="status-badge ${badgeClass}">${statusText}</span>
                  </td>
                  <td class="score-col" style="vertical-align: middle;">۴.۰0</td>
                  <td class="score-col" style="vertical-align: middle; color: ${isCorrectFlag ? '#059669' : '#b91c1c'}">${scoreObtained}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>

        ${sub.isLockedOut ? `
          <div style="background: #fff1f2; border: 1.5px solid #fecdd3; border-radius: 8px; padding: 12px; margin-bottom: 20px; color: #9f1239;">
            <p style="margin: 0; font-weight: bold; font-size: 11px;">⚠️ پرونده انضباطی جلسه امتحانی صفی</p>
            <p style="margin: 5px 0 0 0; font-size: 10px;">
              بر اساس واکاوی ممیزی هوشمند ضدتقلب، به دلیل جابجایی مکرر تَب یا خروج از سیستم فعال، برگه در زمان مسدودیت خودکار ففل گردید.
            </p>
          </div>
        ` : ''}

        <div class="footer-signatures">
          <div class="signature-box">
            <p class="signature-title">پاراف و امضای دبیر سنجش‌گر</p>
            <p class="signature-name">${exam.teacherName}</p>
          </div>
          <div class="signature-box">
            <p class="signature-title">مهر تاییدیه مدیر آموزشگاه</p>
            <p class="signature-name">مهندس صفی</p>
          </div>
          <div class="signature-box" style="display-flex; align-items:center; flex-direction:column; justify-content:center;">
            <p class="signature-title">لینک استعلام دیجیتال اصالت</p>
            <div style="font-family: 'Courier New', monospace; font-size:9px; background:#f1f5f9; padding:6px; border-radius:4px; display:inline-block; border:1px solid #cbd5e1;">
              *SAFI-${exam.id.slice(0, 5).toUpperCase()}-${sub.id.slice(0, 5).toUpperCase()}*
            </div>
          </div>
        </div>

        <div class="system-stamp">
          کارنامه معتبر الکترونیکی تولید شده با متدولوژی‌های استعلام مرکزی پورتال صفی. هرگونه مخدوش کردن برگه باطل‌کننده اصالت آن است.
        </div>

      </div>
    </body>
    </html>
  `;

  doc.open();
  doc.write(printHtml);
  doc.close();

  // Print once the iframe is loaded fully
  setTimeout(() => {
    iframe.contentWindow?.focus();
    iframe.contentWindow?.print();
  }, 350);
}
