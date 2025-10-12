'use client';

import { useState, useRef, useEffect } from 'react';

interface DataPoint {
  label: string;
  value: number;
  color?: string;
}

interface AnalyticsChartProps {
  title: string;
  data: DataPoint[];
  type: 'bar' | 'pie' | 'line' | 'sparkline';
  height?: number;
  showTooltip?: boolean;
  className?: string;
}

export default function AnalyticsChart({ 
  title, 
  data, 
  type, 
  height = 200, 
  showTooltip = true,
  className = '' 
}: AnalyticsChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
  const chartRef = useRef<HTMLDivElement>(null);

  const colors = [
    '#3B82F6', '#8B5CF6', '#10B981', '#F59E0B', '#EF4444',
    '#06B6D4', '#84CC16', '#F97316', '#EC4899', '#6366F1'
  ];

  const maxValue = Math.max(...data.map(d => d.value));
  const total = data.reduce((sum, d) => sum + d.value, 0);

  const handleMouseMove = (e: React.MouseEvent, index: number) => {
    if (!showTooltip) return;
    
    const rect = chartRef.current?.getBoundingClientRect();
    if (rect) {
      setTooltipPosition({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      });
    }
    setHoveredIndex(index);
  };

  const renderBarChart = () => (
    <div className="flex items-end justify-between space-x-2 h-full">
      {data.map((item, index) => {
        const barHeight = (item.value / maxValue) * (height - 40);
        const isHovered = hoveredIndex === index;
        
        return (
          <div key={item.label} className="flex flex-col items-center flex-1">
            <div
              className={`
                w-full rounded-t-lg transition-all duration-300 cursor-pointer
                ${isHovered ? 'scale-105 shadow-lg' : ''}
              `}
              style={{
                height: `${barHeight}px`,
                backgroundColor: item.color || colors[index % colors.length],
                opacity: isHovered ? 1 : 0.8
              }}
              onMouseEnter={(e) => handleMouseMove(e, index)}
              onMouseLeave={() => setHoveredIndex(null)}
              onMouseMove={(e) => handleMouseMove(e, index)}
            />
            <div className="text-xs text-gray-600 dark:text-gray-400 mt-2 text-center truncate w-full">
              {item.label}
            </div>
          </div>
        );
      })}
    </div>
  );

  const renderPieChart = () => {
    let currentAngle = 0;
    const radius = Math.min(height, 200) / 2 - 20;
    const centerX = radius + 20;
    const centerY = radius + 20;

    return (
      <div className="flex items-center justify-center">
        <svg width={radius * 2 + 40} height={radius * 2 + 40}>
          {data.map((item, index) => {
            const percentage = item.value / total;
            const angle = percentage * 2 * Math.PI;
            const isHovered = hoveredIndex === index;
            
            const startAngle = currentAngle;
            const endAngle = currentAngle + angle;
            
            const x1 = centerX + Math.cos(startAngle) * radius;
            const y1 = centerY + Math.sin(startAngle) * radius;
            const x2 = centerX + Math.cos(endAngle) * radius;
            const y2 = centerY + Math.sin(endAngle) * radius;
            
            const largeArcFlag = angle > Math.PI ? 1 : 0;
            
            const pathData = [
              `M ${centerX} ${centerY}`,
              `L ${x1} ${y1}`,
              `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
              'Z'
            ].join(' ');
            
            currentAngle += angle;
            
            return (
              <path
                key={item.label}
                d={pathData}
                fill={item.color || colors[index % colors.length]}
                stroke="white"
                strokeWidth="2"
                className={`
                  cursor-pointer transition-all duration-300
                  ${isHovered ? 'opacity-100 scale-105' : 'opacity-80'}
                `}
                style={{
                  transformOrigin: `${centerX}px ${centerY}px`,
                  transform: isHovered ? 'scale(1.05)' : 'scale(1)'
                }}
                onMouseEnter={(e) => handleMouseMove(e as any, index)}
                onMouseLeave={() => setHoveredIndex(null)}
              />
            );
          })}
        </svg>
      </div>
    );
  };

  const renderLineChart = () => {
    const width = 300;
    const padding = 20;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;
    
    const points = data.map((item, index) => {
      const x = (index / (data.length - 1)) * chartWidth + padding;
      const y = height - ((item.value / maxValue) * chartHeight + padding);
      return { x, y, ...item };
    });
    
    const pathData = points.map((point, index) => 
      `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`
    ).join(' ');

    return (
      <svg width={width} height={height} className="overflow-visible">
        {/* Grid lines */}
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#f3f4f6" strokeWidth="1"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" opacity="0.5" />
        
        {/* Area under the curve */}
        <path
          d={points.length > 0 ? `${pathData} L ${points[points.length - 1]?.x || 0} ${height - padding} L ${padding} ${height - padding} Z` : ''}
          fill="url(#gradient)"
          opacity="0.3"
        />
        
        {/* Line */}
        <path
          d={pathData}
          fill="none"
          stroke="#3B82F6"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        
        {/* Data points */}
        {points.map((point, index) => (
          <circle
            key={index}
            cx={point.x}
            cy={point.y}
            r={hoveredIndex === index ? 6 : 4}
            fill="#3B82F6"
            stroke="white"
            strokeWidth="2"
            className="cursor-pointer transition-all duration-200"
            onMouseEnter={(e) => handleMouseMove(e as any, index)}
            onMouseLeave={() => setHoveredIndex(null)}
          />
        ))}
        
        {/* Gradient definition */}
        <defs>
          <linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" style={{ stopColor: '#3B82F6', stopOpacity: 0.8 }} />
            <stop offset="100%" style={{ stopColor: '#3B82F6', stopOpacity: 0 }} />
          </linearGradient>
        </defs>
      </svg>
    );
  };

  const renderSparkline = () => {
    const width = 120;
    const sparkHeight = 40;
    const points = data.map((item, index) => {
      const x = (index / (data.length - 1)) * width;
      const y = sparkHeight - ((item.value / maxValue) * sparkHeight);
      return `${x},${y}`;
    }).join(' ');

    return (
      <div className="flex items-center space-x-3">
        <svg width={width} height={sparkHeight} className="flex-shrink-0">
          <polyline
            points={points}
            fill="none"
            stroke="#3B82F6"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polyline
            points={`0,${sparkHeight} ${points} ${width},${sparkHeight}`}
            fill="url(#sparklineGradient)"
            opacity="0.3"
          />
          <defs>
            <linearGradient id="sparklineGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" style={{ stopColor: '#3B82F6', stopOpacity: 0.8 }} />
              <stop offset="100%" style={{ stopColor: '#3B82F6', stopOpacity: 0 }} />
            </linearGradient>
          </defs>
        </svg>
        <div className="text-right">
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {data[data.length - 1]?.value || 0}
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            {((data[data.length - 1]?.value || 0) - (data[data.length - 2]?.value || 0)) > 0 ? (
              <span className="text-green-600 dark:text-green-400">↗ +{Math.abs((data[data.length - 1]?.value || 0) - (data[data.length - 2]?.value || 0))}</span>
            ) : (
              <span className="text-red-600 dark:text-red-400">↘ -{Math.abs((data[data.length - 1]?.value || 0) - (data[data.length - 2]?.value || 0))}</span>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderChart = () => {
    switch (type) {
      case 'bar':
        return renderBarChart();
      case 'pie':
        return renderPieChart();
      case 'line':
        return renderLineChart();
      case 'sparkline':
        return renderSparkline();
      default:
        return renderBarChart();
    }
  };

  return (
    <div className={`relative ${className}`}>
      {type !== 'sparkline' && (
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{title}</h3>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Total: {total.toLocaleString()}
          </div>
        </div>
      )}

      <div 
        ref={chartRef}
        className="relative"
        style={{ height: type === 'sparkline' ? 'auto' : height }}
      >
        {renderChart()}

        {/* Tooltip */}
        {showTooltip && hoveredIndex !== null && (
          <div
            className="absolute z-10 px-3 py-2 bg-gray-900 dark:bg-gray-700 text-white text-sm rounded-lg shadow-lg pointer-events-none transform -translate-x-1/2 -translate-y-full"
            style={{
              left: tooltipPosition.x,
              top: tooltipPosition.y - 10
            }}
          >
            <div className="font-medium">{data[hoveredIndex]?.label || ''}</div>
            <div>{data[hoveredIndex]?.value.toLocaleString() || 0}</div>
            {type === 'pie' && data[hoveredIndex] && (
              <div className="text-xs opacity-75">
                {(((data[hoveredIndex]?.value || 0) / total) * 100).toFixed(1)}%
              </div>
            )}
            <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900 dark:border-t-gray-700"></div>
          </div>
        )}
      </div>

      {/* Legend for pie charts */}
      {type === 'pie' && (
        <div className="mt-4 grid grid-cols-2 gap-2">
          {data.map((item, index) => (
            <div key={item.label} className="flex items-center space-x-2">
              <div 
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: item.color || colors[index % colors.length] }}
              />
              <span className="text-sm text-gray-600 dark:text-gray-400 truncate">{item.label}</span>
              <span className="text-sm font-medium text-gray-900 dark:text-white ml-auto">
                {item.value}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}