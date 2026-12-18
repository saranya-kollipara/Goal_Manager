import React from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export function StudyTimeChart({ data = [], title = 'Study Time & Consistency' }) {
  return (
    <section className="surface-paper" style={{ padding: 'var(--space-5)' }}>
      <h2 className="section-heading" style={{ fontSize: 'var(--text-lg)', marginBottom: 4 }}>
        {title}
      </h2>
      <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: 'var(--space-4)' }}>
        Total focused study hours logged per period
      </p>

      {data.length === 0 ? (
        <div className="surface-inset" style={{ padding: 'var(--space-5)', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
          Log study sessions or complete scheduled blocks to visualize study time trends.
        </div>
      ) : (
        <div style={{ width: '100%', height: 280 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 14, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#D8D0BE" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: '#565851', fontSize: 12 }}
                axisLine={{ stroke: '#D8D0BE' }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: '#565851', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                unit="h"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FCFBF7',
                  border: '1px solid #BEB49E',
                  borderRadius: 6,
                  fontSize: 13,
                }}
              />
              <Area
                type="monotone"
                dataKey="hours"
                name="Study Hours"
                stroke="#263F35"
                strokeWidth={2}
                fill="#8A9874"
                fillOpacity={0.28}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}

export default StudyTimeChart;
