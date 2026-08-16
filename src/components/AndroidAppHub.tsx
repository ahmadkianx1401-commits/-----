/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Smartphone, Copy, Check, Terminal, ShieldAlert, Key, Globe, Eye, Code } from 'lucide-react';
import { UserAccount } from '../types';
import AndroidSettingsPanel from './AndroidSettingsPanel';

interface AndroidAppHubProps {
  currentUser: UserAccount;
}

export default function AndroidAppHub({ currentUser }: AndroidAppHubProps) {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedManifest, setCopiedManifest] = useState(false);

  const getAutoLoginUrl = () => {
    const base = window.location.origin;
    return `${base}/?userCode=${currentUser.username}&autoLogin=true`;
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(getAutoLoginUrl());
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const kotlinCode = `package com.sepehr.portal

import android.annotation.SuppressLint
import android.os.Bundle
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.appcompat.app.AppCompatActivity

class MainActivity : AppCompatActivity() {
    private lateinit var webView: WebView

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        
        webView = WebView(this)
        setContentView(webView)

        // Webview configuration customized for Sepehr Portal
        val settings: WebSettings = webView.settings
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.databaseEnabled = true
        settings.useWideViewPort = true
        settings.loadWithOverviewMode = true
        settings.allowFileAccess = true
        settings.allowContentAccess = true
        
        // Custom User Agent to let the portal know it's inside your Android App
        settings.userAgentString = settings.userAgentString + " SepehrAndroidApp/v1.0"

        webView.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView?, url: String?): Boolean {
                if (url != null) {
                    view?.loadUrl(url)
                }
                return true
            }
        }

        // Auto-login URL generated dynamically for current user
        val sepehrPortalUrl = "${getAutoLoginUrl()}"
        webView.loadUrl(sepehrPortalUrl)
    }

    override fun onBackPressed() {
        if (webView.canGoBack()) {
            webView.goBack()
        } else {
            super.onBackPressed()
        }
    }
}`;

  const manifestXml = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.sepehr.portal">

    <!-- Permission required for app integration -->
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="پورتال هوشمند سپهر"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@style/Theme.AppCompat.NoActionBar">
        
        <activity
            android:name=".MainActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>`;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(kotlinCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  const handleCopyManifest = () => {
    navigator.clipboard.writeText(manifestXml);
    setCopiedManifest(true);
    setTimeout(() => setCopiedManifest(false), 2500);
  };

  return (
    <div className="space-y-6 text-right" dir="rtl">
      {/* Introduction Card */}
      <div className="bg-gradient-to-tr from-slate-900 via-indigo-950 to-slate-900 border border-indigo-500/20 text-white rounded-3xl p-6 relative overflow-hidden shadow-xl">
        <div className="absolute top-0 left-0 p-8 opacity-10">
          <Smartphone className="w-40 h-40" />
        </div>
        
        <div className="relative z-10 space-y-3">
          <span className="text-[10px] bg-indigo-500/25 text-indigo-300 font-extrabold px-3 py-1 rounded-full border border-indigo-500/20">اتصال یکپارچه اندروید</span>
          <h2 className="text-lg font-black text-amber-300 flex items-center gap-2">
            مرکز همگام‌سازی و اتصال به اپلیکیشن اندروید سپهر
          </h2>
          <p className="text-xs text-gray-300 leading-relaxed max-w-2xl font-sans">
            توسعه‌دهنده گرامی، جهت اتصال پورتال وب به اپلیکیشن اختصاصی موبایل خود و فعال‌سازی قابلیت‌های پیشرفته نظیر <strong className="text-amber-400">ورود خودکار هوشمند (Auto-Login)</strong> و <strong className="text-amber-400">منوی بارگذاری ویژه موبایل</strong>، کافیست راهنمای گام‌به‌گام زیر را دنبال کنید.
          </p>
        </div>
      </div>

      {/* Auto Login Link Generator */}
      <div className="bg-white rounded-3xl border p-6 shadow-xs space-y-4">
        <h3 className="text-xs font-black text-gray-800 flex items-center gap-2 border-b pb-3">
          <Key className="w-4.5 h-4.5 text-indigo-600" />
          ۱. لینک ورود خودکار اختصاصی شما (Auto-Login URL)
        </h3>
        <p className="text-xs text-gray-600 leading-relaxed font-sans">
          این لینک ویژه حاوی کد کاربری شما به صورت قالب‌بندی شده است. اگر این آدرس را داخل WebView برنامه اندرویدی خود لایو کنید، برنامه **بدون پرسیدن رمز عبور**، دانش‌آموز را فوراً وارد خانه اصلی پورتال می‌کند:
        </p>
        
        <div className="flex items-center gap-2 bg-slate-50 border p-2.5 rounded-2xl">
          <button 
            onClick={handleCopyLink}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedLink ? 'کپی شد!' : 'کپی لینک'}</span>
          </button>
          <div className="w-full text-left overflow-x-auto whitespace-nowrap font-mono text-xs text-gray-500 py-1.5 px-3 select-all scrollbar-thin">
            {getAutoLoginUrl()}
          </div>
        </div>
        
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2 text-xs text-amber-800">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          <p className="font-sans font-medium leading-relaxed">
            <strong>توصیه امنیتی:</strong> لینک ورود خودکار اختصاصی شامل کد کاربری شماست. جهت حفظ محرمانگی نمرات کلاسی و موجودی تراز مالی سپهر، این لینک را در اختیار دیگران قرار ندهید.
          </p>
        </div>
      </div>

      {/* Mobile-First Menu Optimization */}
      <div className="bg-white rounded-3xl border p-6 shadow-xs space-y-4">
        <h3 className="text-xs font-black text-gray-800 flex items-center gap-2 border-b pb-3">
          <Globe className="w-4.5 h-4.5 text-indigo-600" />
          ۲. منوی هوشمند و چیدمان موبایلی خودکار
        </h3>
        <p className="text-xs text-gray-600 leading-relaxed font-sans">
          پورتال سپهر به محض اجرا در نمایشگرهای تلفن همراه یا داخل WebView اندروید، کل ساختار منوها را به **منوی پایینی لمسی (Bottom Navigation Bar)** تغییر داده و دکمه‌های زائد بالای صفحه را پنهان می‌کند. این کار به کاربر حس یک اپلیکیشن کاملاً بومی (Native App) بسیار ساده و روان را منتقل می‌کند.
        </p>
      </div>

      {/* ۲.۵ Advanced Android Client Options panel */}
      <AndroidSettingsPanel />

      {/* Kotlin Android Class Boilerplate Code */}
      <div className="bg-white rounded-3xl border p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b pb-3">
          <h3 className="text-xs font-black text-gray-800 flex items-center gap-2">
            <Terminal className="w-4.5 h-4.5 text-indigo-600" />
            ۳. قطعه کد کاتلین برای کلاس اصلی MainActivity
          </h3>
          <button 
            onClick={handleCopyCode}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-gray-750 font-bold text-xs rounded-xl flex items-center gap-1 transition-all cursor-pointer"
          >
            {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedCode ? 'کپی کاتلین شد!' : 'کپی کل کد'}</span>
          </button>
        </div>
        <p className="text-xs text-gray-600 leading-relaxed font-sans">
          کد زیر را کپی کرده و در فایل <code className="font-mono bg-slate-50 px-1 py-0.5 border rounded text-xs">MainActivity.kt</code> پروژه اندروید استودیو خود جایگزین کنید. این کد تنظیمات مرورگر داخلیWebView را برای سازگاری کامل با پورتال سپهر کانفیگ می‌کند:
        </p>

        <div className="relative">
          <pre className="text-left font-mono text-[10.5px] bg-slate-900 text-slate-200 p-4.5 rounded-2xl overflow-x-auto max-h-80 leading-relaxed border border-slate-800 select-all whitespace-pre">
            {kotlinCode}
          </pre>
        </div>
      </div>

      {/* Android Manifest Permissions */}
      <div className="bg-white rounded-3xl border p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b pb-3">
          <h3 className="text-xs font-black text-gray-800 flex items-center gap-2">
            <Code className="w-4.5 h-4.5 text-indigo-600" />
            ۴. افزودن دسترسی‌ها در فایل AndroidManifest.xml
          </h3>
          <button 
            onClick={handleCopyManifest}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-gray-750 font-bold text-xs rounded-xl flex items-center gap-1 transition-all cursor-pointer"
          >
            {copiedManifest ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedManifest ? 'کپی مانیفست شد!' : 'کپی مانیفست'}</span>
          </button>
        </div>
        <p className="text-xs text-gray-600 leading-relaxed font-sans">
          دیگر فراموش نکنید که مجوز دسترسی به اینترنت را به صورت فوق در فایل پیکربندی اصلی اندروید اضافه کنید:
        </p>

        <div className="relative">
          <pre className="text-left font-mono text-[10.5px] bg-slate-900 text-slate-200 p-4.5 rounded-2xl overflow-x-auto leading-relaxed border border-slate-800 select-all whitespace-pre">
            {manifestXml}
          </pre>
        </div>
      </div>
    </div>
  );
}
