import React, { useState } from 'react';
import { UserAccount, ShopItem } from '../types';
import { ShoppingBag, Trophy, Star, Sparkles, Droplets, CloudSnow, Crown, Coins, Gem, ArrowUpCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import VisualEffectsManager from './VisualEffectsManager';

// Mock shop items including gorgeous 3D dynamic Interactive layout skins
const SHOP_ITEMS: ShopItem[] = [
  { id: 'eff_rain', title: 'قطره‌های باران بهاری', description: 'افکت بصری بارش باران آرام در پس زمینه به صورت زنده', price: 1500, type: 'effect', effectClass: 'rain-effect', iconName: 'Droplets' },
  { id: 'eff_snow', title: 'بارش برف زمستانی', description: 'افکت برفی نرم برای تمرکز و آرامش بیشتر', price: 2000, type: 'effect', effectClass: 'snow-effect', iconName: 'CloudSnow' },
  { id: 'eff_cosmic', title: 'کیهان و ستاره‌ها', description: 'پارتیکل‌ها و ستاره‌های چشم نواز در زمینه محیط', price: 3000, type: 'effect', effectClass: 'cosmic-effect', iconName: 'Sparkles' },
  { id: 'badge_pro', title: 'نشان زرین محصل ممتاز', description: 'اضافه شدن یک تاج طلایی کنار نام شما در تمام پورتال', price: 1000, type: 'badge', iconName: 'Crown' },
  { id: 'theme_crystal', title: '✨💎 تم ۳بعدی روشن سپیده‌دم کریستال', description: 'قالب سه‌بعدی لوکس روشن همراه با حاشیه‌های طلایی برجسته و پنل‌های کریستال فوق مدرن', price: 2500, type: 'theme', iconName: 'Star' },
  { id: 'theme_diamond', title: '🌌💎 تم ۳بعدی تاریک شب نئون الماس', description: 'قالب سه‌بعدی تیره لوکس با حاشیه‌های درخشان فیروره‌ای و ارغوانی، فوق‌العاده چشم‌نواز و زنده', price: 3500, type: 'theme', iconName: 'Star' },
  { id: 'theme_emerald', title: '🌴💎 تم ۳بعدی سبز واحه زمرّد', description: 'قالب سه‌بعدی الهام گرفته از آرامش طبیعت با جلا و پنل‌های صیقلی زمرّدی غنی و حواشی ملایم', price: 3000, type: 'theme', iconName: 'Star' }
];

interface StudentShopProps {
  currentUser: UserAccount;
  allUsers: UserAccount[];
  onPurchase: (item: ShopItem) => void;
  onEquipEffect: (effectId: string | undefined) => void;
  onEquipTheme?: (themeId: string) => void;
  activeThemeId?: string;
}

export default function StudentShop({ currentUser, allUsers, onPurchase, onEquipEffect, onEquipTheme, activeThemeId }: StudentShopProps) {
  const [activeTab, setActiveTab] = useState<'shop' | 'leaderboard'>('shop');

  // Sorted users by assetsValue for leaderboard
  const students = allUsers.filter(u => u.role === 'student');
  const sortedStudents = [...students].sort((a, b) => (b.assetsValue || 0) - (a.assetsValue || 0));

  // Dynamic privilege point system
  const myPurchased = currentUser.purchasedItems || [];
  const currentPoints = currentUser.points || 0;
  const currentAssets = currentUser.assetsValue || currentUser.points || 0;

  const isDark = activeThemeId && ['diamond-night', 'emerald-oasis', 'galactic-obsidian', 'royal-indigo', 'cyber-berry'].includes(activeThemeId);
  const containerClass = isDark 
    ? 'bg-slate-900/60 border-slate-800/80 backdrop-blur-xl shadow-2xl text-white' 
    : 'bg-white border-slate-200 shadow-sm text-slate-800';
  const headerClass = isDark
    ? 'p-5 border-b border-slate-800/80 bg-slate-950/40'
    : 'p-5 border-b border-slate-100 bg-slate-50/50';

  const titleClass = isDark ? 'text-white' : 'text-slate-800';
  const descClass = isDark ? 'text-slate-300' : 'text-slate-500';
  const pointsTextClass = isDark ? 'text-slate-200' : 'text-slate-700';

  const cardClass = (itemId: string, hasBought: boolean) => {
    if (isDark) {
      if (activeThemeId === 'diamond-night') {
        return `glass-panel-diamond p-5 border-2 relative overflow-hidden transition-all text-cyan-100`;
      }
      return `rounded-3xl p-5 border-2 transition-all relative overflow-hidden bg-slate-950/40 ${hasBought ? 'border-emerald-500/45 shadow-[0_0_15px_rgba(16,185,129,0.1)]' : 'border-slate-800 hover:border-indigo-500/40'}`;
    }
    return `bg-white rounded-3xl p-5 border-2 transition-all relative overflow-hidden ${hasBought ? 'border-emerald-500/50 shadow-emerald-100/50' : 'border-slate-100 hover:border-indigo-200'} text-slate-800`;
  };

  const handlePurchase = (item: ShopItem) => {
    if (currentPoints >= item.price && !myPurchased.includes(item.id)) {
      onPurchase(item);
    }
  };

  const toggleEquip = (item: ShopItem) => {
    if (item.type === 'effect') {
      if (currentUser.activeEffectId === item.id) {
        onEquipEffect(undefined);
      } else {
        onEquipEffect(item.id);
      }
    } else if (item.type === 'theme') {
      if (onEquipTheme) {
        const mappedThemeId = item.id === 'theme_crystal' ? 'crystal-dawn' : item.id === 'theme_diamond' ? 'diamond-night' : item.id === 'theme_emerald' ? 'emerald-oasis' : 'light';
        onEquipTheme(mappedThemeId);
      }
    }
  };

  return (
    <div className="w-full" dir="rtl">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-l from-amber-600 via-orange-600 to-rose-600 rounded-3xl p-6 text-white mb-8 shadow-xl flex flex-col md:flex-row justify-between items-center relative overflow-hidden">
        <div className="absolute -left-6 -top-6 w-32 h-32 bg-yellow-400/20 blur-3xl rounded-full" />
        <div className="z-10">
          <h2 className="text-2xl font-black flex items-center gap-2 mb-2">
            <ShoppingBag className="w-6 h-6 text-yellow-300 animate-bounce" />
            فروشگاه و تالار مشاهیر امتیازی
          </h2>
          <p className="text-sm text-yellow-100/90 font-medium max-w-xl leading-relaxed">
            با فعالیت کلاسی، حل سوالات روزانه و مطالعه درسنامه‌ها امتیاز کسب کنید. در اینجا می‌توانید با امتیازات خود قدرت‌ها، افکت‌ها و تم‌های باحال بخرید. ارزش خریدهای شما به عنوان "سرمایه" در رده‌بندی ثبت می‌شود!
          </p>
        </div>
        <div className="z-10 mt-6 md:mt-0 flex gap-4">
          <div className="bg-black/20 backdrop-blur-md rounded-2xl p-4 text-center min-w-28 border border-white/10">
             <div className="text-xs text-yellow-200 font-bold mb-1">امتیاز فعلی (قابل خرج)</div>
             <div className="text-2xl font-black flex items-center justify-center gap-1.5">
               {currentPoints} <Coins className="w-5 h-5 text-yellow-500 animate-pulse" />
             </div>
          </div>
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 text-center min-w-28 border border-white/20">
              <div className="text-xs text-white font-bold mb-1">کل سرمایه اقتصادی</div>
              <div className="text-2xl font-black flex items-center justify-center gap-1.5 line-clamp-1">
                {currentAssets} <Gem className="w-5 h-5 text-cyan-300" />
              </div>
          </div>
        </div>
      </div>

      <div className={`flex p-1.5 rounded-2xl mb-6 w-max mx-auto md:mx-0 ${isDark ? 'bg-slate-900/60 border border-slate-800' : 'bg-slate-200/50'}`}>
        <button
          onClick={() => setActiveTab('shop')}
          className={`px-6 py-2.5 rounded-xl text-sm font-black transition-all flex items-center gap-2 ${
            activeTab === 'shop' 
              ? (isDark ? 'bg-indigo-650 text-white shadow shadow-indigo-950 font-black' : 'bg-white text-indigo-700 shadow shadow-indigo-100') 
              : (isDark ? 'text-slate-400 hover:text-slate-200 cursor-pointer' : 'text-slate-500 hover:text-slate-700 cursor-pointer')
          }`}
        >
          <ShoppingBag className="w-5 h-5" /> بازارچه ویژگی‌ها
        </button>
        <button
          onClick={() => setActiveTab('leaderboard')}
          className={`px-6 py-2.5 rounded-xl text-sm font-black transition-all flex items-center gap-2 ${
            activeTab === 'leaderboard' 
              ? (isDark ? 'bg-pink-650 text-white shadow shadow-pink-950 font-black' : 'bg-white text-rose-600 shadow shadow-rose-100') 
              : (isDark ? 'text-slate-400 hover:text-slate-200 cursor-pointer' : 'text-slate-500 hover:text-slate-700 cursor-pointer')
          }`}
        >
          <Trophy className="w-5 h-5" /> رده‌بندی ثروتمندان
        </button>
      </div>

      {activeTab === 'shop' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <VisualEffectsManager currentUser={currentUser} onEquipEffect={onEquipEffect} />
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SHOP_ITEMS.map(item => {
            const hasBought = myPurchased.includes(item.id);
            const canAfford = currentPoints >= item.price;
            
            // Check if equipped
            let isEquipped = false;
            if (item.type === 'effect') {
              isEquipped = currentUser.activeEffectId === item.id;
            } else if (item.type === 'theme') {
              const mappedThemeId = item.id === 'theme_crystal' ? 'crystal-dawn' : item.id === 'theme_diamond' ? 'diamond-night' : item.id === 'theme_emerald' ? 'emerald-oasis' : 'light';
              isEquipped = activeThemeId === mappedThemeId;
            }
            
            return (
              <div key={item.id} className={cardClass(item.id, hasBought)}>
                {hasBought && <div className="absolute top-0 right-0 bg-emerald-500 text-white text-[10px] font-black px-3 py-1 rounded-bl-xl z-10">خریداری شده</div>}
                
                <div className="flex items-start gap-4 mb-4 mt-2">
                  <div className={`p-3 rounded-2xl shrink-0 ${hasBought ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-500/10 text-indigo-400'}`}>
                    {item.iconName === 'Droplets' && <Droplets className="w-6 h-6 animate-pulse" />}
                    {item.iconName === 'CloudSnow' && <CloudSnow className="w-6 h-6 animate-pulse" />}
                    {item.iconName === 'Sparkles' && <Sparkles className="w-6 h-6" />}
                    {item.iconName === 'Crown' && <Crown className="w-6 h-6" />}
                    {item.iconName === 'Star' && <Star className="w-6 h-6" />}
                  </div>
                  <div>
                    <h3 className={`${titleClass} font-extrabold text-sm leading-tight mb-1`}>{item.title}</h3>
                    <p className={`${descClass} text-[11px] font-medium leading-relaxed`}>{item.description}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between mt-auto pt-2 border-t border-slate-500/10">
                  <div className={`flex items-center gap-1.5 font-black text-base ${pointsTextClass}`}>
                     {item.price} <Coins className="w-4 h-4 text-yellow-500" />
                  </div>
                  
                  {hasBought ? (
                    <button 
                      onClick={() => toggleEquip(item)}
                      className={`px-4 py-2 rounded-xl text-[11px] font-black cursor-pointer transition-colors ${isEquipped ? 'bg-amber-500 text-slate-950 font-black shadow-md border-none' : 'bg-indigo-600 hover:bg-indigo-700 text-white border-none'}`}
                    >
                      {item.type === 'effect' ? (isEquipped ? 'غیرفعال کردن افکت' : 'اعمال افکت روی کلسیم') : (isEquipped ? 'پوسته فعال و زنده' : 'اعمال پوسته ۳بعدی')}
                    </button>
                  ) : (
                    <button 
                      onClick={() => handlePurchase(item)}
                      disabled={!canAfford}
                      className={`px-4 py-2 rounded-xl text-[11px] font-black transition-all border cursor-pointer ${canAfford ? 'bg-white text-indigo-600 border-indigo-200' : 'bg-slate-100 text-slate-400 border-indigo-100 cursor-not-allowed opacity-70'}`}
                    >
                      خرید قابلیت
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          </div>
        </motion.div>
      )}

      {activeTab === 'leaderboard' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`rounded-3xl border overflow-hidden ${containerClass}`}>
          <div className={`${headerClass} flex justify-between items-center`}>
            <h3 className={`font-extrabold flex items-center gap-2 ${titleClass}`}>
              <Trophy className="w-5 h-5 text-yellow-500 animate-bounce" />
              لیدربورد سرمایه‌داران (برترین شاگردان دپارتمان)
            </h3>
            <div className={`text-[10.5px] font-medium ${descClass}`}>بر اساس مجموع امتیازات و خریدهای فروشگاه</div>
          </div>
          <div className="p-0">
            {sortedStudents.map((s, idx) => (
              <div key={s.id} className={`flex items-center justify-between p-4 border-b last:border-0 transition-colors ${isDark ? 'border-slate-800 hover:bg-slate-900/30' : 'border-slate-100 hover:bg-slate-50'} ${s.id === currentUser.id ? (isDark ? 'bg-indigo-950/35' : 'bg-indigo-50/40') : ''}`}>
                <div className="flex items-center gap-4">
                  <div className={`w-8 h-8 flex items-center justify-center rounded-full font-black text-sm shrink-0 ${idx === 0 ? 'bg-yellow-100 text-yellow-700 border-2 border-yellow-400' : idx === 1 ? 'bg-slate-100 text-slate-700 border-2 border-slate-300' : idx === 2 ? 'bg-orange-100 text-orange-850 border-2 border-orange-300' : 'bg-slate-500/10 text-slate-400'}`}>
                    {idx + 1}
                  </div>
                  <div>
                    <div className={`font-black text-sm flex items-center gap-1.5 ${titleClass}`}>
                      {s.name}
                      {s.id === currentUser.id && <span className="bg-indigo-650 text-white text-[9px] px-1.5 py-0.5 rounded font-black">شما</span>}
                      {s.purchasedItems?.includes('badge_pro') && <Crown className="w-4 h-4 text-yellow-550" />}
                    </div>
                    <div className={`text-[10px] font-medium mt-0.5 ${descClass}`}>پایه {s.grade} متوسطه اول</div>
                  </div>
                </div>
                <div className="text-left flex rtl:flex-row-reverse items-center justify-end gap-5">
                  <div className="flex flex-col items-end">
                    <span className={`text-[10px] font-bold mb-0.5 ${descClass}`}>کیف پول</span>
                    <span className={`text-sm font-bold flex items-center gap-1 ${titleClass}`}>{s.points || 0} <Coins className="w-3.5 h-3.5 text-yellow-500" /></span>
                  </div>
                  <div className={`h-6 w-px ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`} />
                  <div className="flex flex-col items-end">
                    <span className="text-[10px] text-indigo-400 font-bold mb-0.5 flex items-center gap-1">سرمایه کل <ArrowUpCircle className="w-3 h-3" /></span>
                    <span className="text-lg font-black text-indigo-500 flex items-center gap-1">{s.assetsValue || s.points || 0} <Gem className="w-4 h-4" /></span>
                  </div>
                </div>
              </div>
            ))}
            {sortedStudents.length === 0 && (
              <div className={`p-8 text-center font-medium ${descClass}`}>هیچ دانش‌آموزی در سیستم ثبت نشده است.</div>
            )}
          </div>
        </motion.div>
      )}
      
    </div>
  );
}
