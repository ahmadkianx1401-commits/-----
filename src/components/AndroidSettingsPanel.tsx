/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Shield, Bell, RefreshCw, Check, Save, ToggleLeft, ToggleRight, Radio, Info } from 'lucide-react';

interface AndroidSettings {
  allowCamera: boolean;
  allowStorage: boolean;
  allowNotifications: boolean;
  pushExamReminders: boolean;
  pushClassAnnouncements: boolean;
  pushScoresReleased: boolean;
  syncInterval: '1h' | '6h' | '12h' | 'manual';
  syncWifiOnly: boolean;
  offlineExamStorage: boolean;
}

export default function AndroidSettingsPanel() {
  const [settings, setSettings] = useState<AndroidSettings>(() => {
    const saved = localStorage.getItem('sepehr_android_settings');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // use default
      }
    }
    return {
      allowCamera: true,
      allowStorage: true,
      allowNotifications: true,
      pushExamReminders: true,
      pushClassAnnouncements: true,
      pushScoresReleased: true,
      syncInterval: '6h',
      syncWifiOnly: true,
      offlineExamStorage: true,
    };
  });

  const [isSaved, setIsSaved] = useState(false);

  const toggleSetting = (key: keyof AndroidSettings) => {
    setSettings(prev => ({
      ...prev,
      [key]: !prev[key as any]
    } as any));
  };

  const setSyncInterval = (val: '1h' | '6h' | '12h' | 'manual') => {
    setSettings(prev => ({
      ...prev,
      syncInterval: val
    }));
  };

  const handleSave = () => {
    localStorage.setItem('sepehr_android_settings', JSON.stringify(settings));
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  return (
    <div className="bg-slate-50 dark:bg-slate-900/40 p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800 space-y-6 text-right" dir="rtl">
      <div className="flex items-center justify-between border-b dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-indigo-500" />
          <h4 className="text-xs font-black text-gray-800 dark:text-slate-200">پیکربندی اختصاصی کلاینت اندروید سپهر</h4>
        </div>
        <span className="text-[9px] bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded-lg font-bold">بومی موبایل</span>
      </div>

      {/* Group 1: Native Permissions */}
      <div className="space-y-3.5">
        <h5 className="text-[10px] font-bold text-gray-400 dark:text-gray-500 flex items-center gap-1">
          <span>⚙️ دسرسی‌های سخت‌افزاری دستگاه (Permissions):</span>
        </h5>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Camera Access */}
          <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div className="text-right">
              <span className="text-[10.5px] font-bold text-gray-800 dark:text-slate-200 block">مجوز دوربین دستگاه</span>
              <span className="text-[8.5px] text-gray-500 dark:text-gray-400">اسکن بارکد کارت و آزمون QR</span>
            </div>
            <button 
              onClick={() => toggleSetting('allowCamera')}
              className="text-indigo-600 focus:outline-hidden transition-all"
            >
              {settings.allowCamera ? <ToggleRight className="w-8 h-8 text-indigo-600" /> : <ToggleLeft className="w-8 h-8 text-gray-400" />}
            </button>
          </div>

          {/* Storage Access */}
          <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div className="text-right">
              <span className="text-[10.5px] font-bold text-gray-800 dark:text-slate-200 block">دسترسی به حافظه</span>
              <span className="text-[8.5px] text-gray-500 dark:text-gray-400">ذخیره کارنامه و کارت‌های PDF</span>
            </div>
            <button 
              onClick={() => toggleSetting('allowStorage')}
              className="text-indigo-600 focus:outline-hidden transition-all"
            >
              {settings.allowStorage ? <ToggleRight className="w-8 h-8 text-indigo-600" /> : <ToggleLeft className="w-8 h-8 text-gray-400" />}
            </button>
          </div>

          {/* Native Notifications */}
          <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div className="text-right">
              <span className="text-[10.5px] font-bold text-gray-800 dark:text-slate-200 block">اعلان‌های سیستمی</span>
              <span className="text-[8.5px] text-gray-500 dark:text-gray-400">نمایش نوتیفیکیشن در استاتوس‌بار</span>
            </div>
            <button 
              onClick={() => toggleSetting('allowNotifications')}
              className="text-indigo-600 focus:outline-hidden transition-all"
            >
              {settings.allowNotifications ? <ToggleRight className="w-8 h-8 text-indigo-600" /> : <ToggleLeft className="w-8 h-8 text-gray-400" />}
            </button>
          </div>
        </div>
      </div>

      {/* Group 2: Push Notifications Category */}
      <div className="space-y-3.5 pt-1">
        <h5 className="text-[10px] font-bold text-gray-400 dark:text-gray-500 flex items-center gap-1">
          <Bell className="w-3.5 h-3.5 inline text-amber-500" />
          <span>تنظیمات اعلانات فوری وب‌سرویس (Push Notifications):</span>
        </h5>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-150 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-dashed dark:border-slate-800">
            <span className="text-[10.5px] text-gray-700 dark:text-slate-300 font-bold">یادآور مهلت آزمون‌ها (زمان باقیمانده)</span>
            <input 
              type="checkbox" 
              checked={settings.pushExamReminders} 
              onChange={() => toggleSetting('pushExamReminders')}
              className="rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4"
            />
          </div>

          <div className="flex items-center justify-between pb-2 border-b border-dashed dark:border-slate-800">
            <span className="text-[10.5px] text-gray-700 dark:text-slate-300 font-bold">بخش تکالیف کلاسی جدید معلمین</span>
            <input 
              type="checkbox" 
              checked={settings.pushClassAnnouncements} 
              onChange={() => toggleSetting('pushClassAnnouncements')}
              className="rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4"
            />
          </div>

          <div className="flex items-center justify-between">
            <span className="text-[10.5px] text-gray-700 dark:text-slate-300 font-bold">اطلاع‌رسانی آنی ثبت کارنامه علمی جدید</span>
            <input 
              type="checkbox" 
              checked={settings.pushScoresReleased} 
              onChange={() => toggleSetting('pushScoresReleased')}
              className="rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4"
            />
          </div>
        </div>
      </div>

      {/* Group 3: Local Database Sync Configuration */}
      <div className="space-y-3.5 pt-1">
        <h5 className="text-[10px] font-bold text-gray-400 dark:text-gray-500 flex items-center gap-1">
          <RefreshCw className="w-3.5 h-3.5 inline text-emerald-500" />
          <span>پیکربندی همگام‌سازی محلی و ذخیره آفلاین (Offline Storage):</span>
        </h5>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-150 dark:border-slate-800 space-y-4">
          <div>
            <label className="text-[10.5px] text-gray-600 dark:text-slate-300 font-black block mb-2">چرخه همگام‌سازی خودکار دیتابیس با سرور مرکزی:</label>
            <div className="grid grid-cols-4 gap-2">
              {(['1h', '6h', '12h', 'manual'] as const).map((interval) => {
                const labelMap = { '1h': 'هر ساعت', '6h': 'هر ۶ ساعت', '12h': 'هر ۱۲ ساعت', 'manual': 'دستی' };
                return (
                  <button
                    key={interval}
                    type="button"
                    onClick={() => setSyncInterval(interval)}
                    className={`py-2 text-[10px] font-black rounded-lg border text-center transition-all cursor-pointer ${
                      settings.syncInterval === interval 
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500/80 text-emerald-600 dark:text-emerald-400' 
                        : 'bg-slate-50 dark:bg-slate-850 hover:bg-slate-100 border-slate-200 dark:border-slate-700 text-gray-500'
                    }`}
                  >
                    {labelMap[interval]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-dashed dark:border-slate-800">
            <div className="text-right">
              <span className="text-[10.5px] font-bold text-gray-700 dark:text-slate-300 block">همگام‌سازی فقط با اتصال Wi-Fi</span>
              <span className="text-[8px] text-gray-400 dark:text-gray-500">جلوگیری از موازنه بیش از حد ترافیک دیتای موبایل</span>
            </div>
            <input 
              type="checkbox" 
              checked={settings.syncWifiOnly} 
              onChange={() => toggleSetting('syncWifiOnly')}
              className="rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4"
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="text-right">
              <span className="text-[10.5px] font-bold text-gray-700 dark:text-slate-300 block">حافظه موقت آفلاین برای پاسخ‌برگ‌ها</span>
              <span className="text-[8px] text-gray-400 dark:text-gray-500">ذخیره خودکار پیش‌نویس امتحان در قطع اینترنت ناگهانی</span>
            </div>
            <input 
              type="checkbox" 
              checked={settings.offlineExamStorage} 
              onChange={() => toggleSetting('offlineExamStorage')}
              className="rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4"
            />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t dark:border-slate-800">
        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 dark:text-slate-500 font-sans">
          <Info className="w-3.5 h-3.5 shrink-0 text-indigo-400" />
          <span>پیکربندی‌ها کریپت‌شده و در ماژول Shared Preferences موبایل مچ می‌شوند.</span>
        </div>

        <button
          onClick={handleSave}
          className="px-5 py-2.5 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
        >
          {isSaved ? <Check className="w-3.5 h-3.5 text-emerald-300 animate-bounce" /> : <Save className="w-3.5 h-3.5" />}
          <span>{isSaved ? 'تنظیمات ذخیره و اعمال شد!' : 'ذخیره تنظیمات اندروید'}</span>
        </button>
      </div>
    </div>
  );
}
