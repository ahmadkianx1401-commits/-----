import React from 'react';
import { UserAccount } from '../types';
import { Users, ShoppingBag, Coins, Gem } from 'lucide-react';

export default function AdminShopMonitor({ allUsers }: { allUsers: UserAccount[] }) {
  const students = allUsers.filter(u => u.role === 'student');

  return (
    <div className="w-full space-y-6" dir="rtl">
      <h2 className="text-xl font-black text-gray-800 flex items-center gap-2">
        <Users className="w-6 h-6 text-indigo-600" />
        پایش فعالیت‌های خرید دانش‌آموزان
      </h2>
      <div className="bg-white rounded-3xl p-6 border shadow-sm">
        <table className="w-full text-right text-sm">
          <thead>
            <tr className="text-gray-500 border-b">
              <th className="pb-3 font-bold">نام دانش‌آموز</th>
              <th className="pb-3 font-bold">امتیاز فعلی</th>
              <th className="pb-3 font-bold">سرمایه کل</th>
              <th className="pb-3 font-bold">موارد خریداری شده (ID)</th>
            </tr>
          </thead>
          <tbody>
            {students.map(s => (
              <tr key={s.id} className="border-b last:border-0">
                <td className="py-4 font-bold text-gray-800">{s.name}</td>
                <td className="py-4 font-mono text-yellow-600 font-bold">{s.points || 0}</td>
                <td className="py-4 font-mono text-cyan-600 font-bold">{s.assetsValue || 0}</td>
                <td className="py-4 text-xs font-medium text-gray-500">
                  {s.purchasedItems?.join(', ') || 'هیچ'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
