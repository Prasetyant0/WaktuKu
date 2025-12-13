import React from 'react';

const BarChart = ({ data, maxValue, delay = 0 }) => {
  return (
    <div
      className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-xl p-6 animate-fade-in"
      style={{ animationDelay: `${delay}ms` }}
    >
      <h3 className="text-lg font-semibold text-white mb-6">Distribusi Tugas</h3>
      <div className="space-y-4">
        {data.map((item, index) => {
          const percentage = maxValue > 0 ? (item.value / maxValue) * 100 : 0;
          return (
            <div key={item.label} className="animate-slide-up" style={{ animationDelay: `${delay + index * 100}ms` }}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-slate-300">{item.label}</span>
                <span className="text-sm font-semibold text-white">{item.value}</span>
              </div>
              <div className="h-2 bg-slate-700/50 rounded-full overflow-hidden">
                <div
                  className={`h-full ${item.color} rounded-full transition-all duration-1000 ease-out`}
                  style={{
                    width: `${percentage}%`,
                    transitionDelay: `${index * 100}ms`
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default BarChart;
