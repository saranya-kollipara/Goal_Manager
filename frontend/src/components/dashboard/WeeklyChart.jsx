import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export function WeeklyChart({ data = [] }) {
  return (
    <section className="section-block" aria-labelledby="weekly-progress-heading">
      <div className="section-heading-row">
        <div>
          <h2 id="weekly-progress-heading" className="section-heading">
            Weekly Study Activity
          </h2>
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 2 }}>
            Logged study minutes across the past 7 days
          </p>
        </div>
      </div>

      {data.length === 0 ? (
        <div className="surface-inset" style={{ padding: 'var(--space-5)', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
          No weekly activity logged yet. Complete scheduled study tasks or log sessions to populate this chart.
        </div>
      ) : (
        <div className="surface-paper" style={{ padding: 'var(--space-4)', height: 260 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#D8D0BE" vertical={false} />
              <XAxis
                dataKey="day"
                tick={{ fill: '#565851', fontSize: 12 }}
                axisLine={{ stroke: '#D8D0BE' }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: '#565851', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FCFBF7',
                  border: '1px solid #BEB49E',
                  borderRadius: 6,
                  fontSize: 13,
                }}
              />
              <Bar
                dataKey="minutes"
                name="Study Minutes"
                fill="#263F35"
                radius={[4, 4, 0, 0]}
                maxBarSize={36}
              />
              {data.some((d) => d.target_minutes !== undefined) && (
                <Bar
                  dataKey="target_minutes"
                  name="Target Minutes"
                  fill="#8A9874"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={36}
                />
              )}
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}

export default WeeklyChart;
