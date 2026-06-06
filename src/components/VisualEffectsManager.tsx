import React from 'react';
import { UserAccount } from '../types';
import { Sparkles, Snowflake, CloudRain, Star } from 'lucide-react';

interface Effect {
  id: string;
  name: string;
  icon: React.ReactNode;
}

const EFFECTS: Effect[] = [
  { id: 'none', name: 'غیرفعال', icon: <span className="text-sm">🚫</span> },
  { id: 'eff_rain', name: 'باران ملایم', icon: <CloudRain className="w-5 h-5 text-blue-400" /> },
  { id: 'eff_snow', name: 'برف سبک', icon: <Snowflake className="w-5 h-5 text-cyan-200" /> },
  { id: 'eff_cosmic', name: 'کهکشان ستاره‌ای', icon: <Star className="w-5 h-5 text-purple-400" /> },
];

export default function VisualEffectsManager({ 
  currentUser, 
  onEquipEffect 
}: { 
  currentUser: UserAccount, 
  onEquipEffect: (effectId: string) => void 
}) {
  return (
    <div className="bg-white rounded-3xl p-6 border shadow-sm space-y-4" dir="rtl">
      <h3 className="font-black text-gray-800 flex items-center gap-2">
        <Sparkles className="w-5 h-5 text-amber-500" />
        مدیریت جلوه‌های محیطی
      </h3>
      <p className="text-xs text-gray-500">جلوه بصری دلخواه خود را برای محیط کاربری فعال کنید:</p>
      
      <div className="grid grid-cols-2 gap-3">
        {EFFECTS.map(effect => (
          <button
            key={effect.id}
            onClick={() => onEquipEffect(effect.id)}
            className={`p-4 border rounded-2xl flex flex-col items-center gap-2 transition-all ${
              currentUser.activeEffectId === effect.id 
                ? 'bg-indigo-50 border-indigo-200 ring-2 ring-indigo-100' 
                : 'bg-white hover:bg-slate-50'
            }`}
          >
            {effect.icon}
            <span className="text-[11px] font-bold text-gray-700">{effect.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
