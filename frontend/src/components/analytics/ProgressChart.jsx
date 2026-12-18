import React from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export function ProgressChart({ data = [], title = 'Planned vs. Actual Progress' }) {
  return (
    <section className="surface-paper" style={{ padding: 'var(--space-5)' }}>
      <h2 className="section-heading" style={{ fontSize: 'var(--text-lg)', marginBottom: 4 }}>
        {title}
      </h2>
      <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: 'var(--space-4)' }}>
        Comparing cumulative planned pace against verified completion
      </p>

      {data.length === 0 ? (
        <div className="surface-inset" style={{ padding: 'var(--space-5)', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
          No planned-versus-actual history recorded yet.
        </div>
      ) : (
        <div style={{ width: '100%', height: 280 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 10, right: 14, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#D8D0BE" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: '#565851', fontSize: 12 }}
                axisLine={{ stroke: '#D8D0BE' }}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fill: '#565851', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                unit="%"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FCFBF7',
                  border: '1px solid #BEB49E',
                  borderRadius: 6,
                  fontSize: 13,
                }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line
                type="monotone"
                dataKey="planned"
                name="Planned %"
                stroke="#8A9874"
                strokeWidth={2}
                strokeDasharray="5 4"
                dot={{ r: 3 }}
              />
              <Line
                type="monotone"
                dataKey="actual"
                name="Actual %"
                stroke="#263F35"
                strokeWidth={2.5}
                dot={{ r: 3.5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}

export default ProgressChart;
