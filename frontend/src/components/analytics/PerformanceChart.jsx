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

export function PerformanceChart({
  data = [],
  title = 'Topic-Wise Assessment Mastery',
  dataKey = 'score',
  nameKey = 'topic',
}) {
  return (
    <section className="surface-paper" style={{ padding: 'var(--space-5)' }}>
      <h2 className="section-heading" style={{ fontSize: 'var(--text-lg)', marginBottom: 4 }}>
        {title}
      </h2>
      <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: 'var(--space-4)' }}>
        Average recorded assessment score by subject area
      </p>

      {data.length === 0 ? (
        <div className="surface-inset" style={{ padding: 'var(--space-5)', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
          Complete at least one diagnostic assessment to view topic mastery metrics.
        </div>
      ) : (
        <div style={{ width: '100%', height: 280 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 14, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#D8D0BE" vertical={false} />
              <XAxis
                dataKey={nameKey}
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
              <Bar
                dataKey={dataKey}
                name="Score %"
                fill="#B86F52"
                radius={[4, 4, 0, 0]}
                maxBarSize={42}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}

export default PerformanceChart;
