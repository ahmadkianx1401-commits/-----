import React from 'react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip 
} from 'recharts';

interface WeeklyProgressChartProps {
  data: { week: string; average: number }[];
}

export default function WeeklyProgressChart({ data }: WeeklyProgressChartProps) {
  return (
    <div className="bg-white p-6 rounded-3xl border shadow-xs">
      <h3 className="text-xs font-black text-gray-800 mb-6 flex items-center gap-1.5">
        📈 نمودار پیشرفت هفتگی نمرات
      </h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="week" tick={{ fontSize: 10 }} />
            <YAxis domain={[0, 20]} tick={{ fontSize: 10 }} />
            <Tooltip contentStyle={{ fontSize: '10px' }} />
            <Area type="monotone" dataKey="average" stroke="#4f46e5" fill="#e0e7ff" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
