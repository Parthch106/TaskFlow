import React, { useMemo, useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

interface HeatmapProps {
  data: Record<string, number>;
  year?: number;
  title?: string;
  colorScheme?: 'green' | 'blue' | 'purple';
  onCellClick?: (date: string, value: number) => void;
}

interface TooltipData {
  date: string;
  value: number;
  x: number;
  y: number;
}

export const ContributionHeatmap: React.FC<HeatmapProps> = ({
  data,
  year = new Date().getFullYear(),
  title = 'Contribution Heatmap',
  colorScheme = 'green',
  onCellClick,
}) => {
  const [tooltip, setTooltip] = useState<TooltipData | null>(null);
  const hoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const gridContainerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);

  // Theme-aware color schemes
  const colorSchemes = {
    green: {
      empty: 'var(--muted)',
      outside: 'var(--background)',
      levels: ['#065f46', '#059669', '#10b981', '#34d399'],
    },
    blue: {
      empty: 'var(--muted)',
      outside: 'var(--background)',
      levels: ['#1e3a5f', '#1e40af', '#3b82f6', '#60a5fa'],
    },
    purple: {
      empty: 'var(--muted)',
      outside: 'var(--background)',
      levels: ['#4c1d95', '#6d28d9', '#8b5cf6', '#a78bfa'],
    },
  };

  const colors = colorSchemes[colorScheme];

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const calendarData = useMemo(() => {
    const result: { date: Date; value: number; isCurrentYear: boolean }[][] = [];
    const startDate = new Date(year, 0, 1);
    const endDate = new Date(year + 1, 0, 0);
    const calendarStart = new Date(startDate);
    calendarStart.setDate(calendarStart.getDate() - calendarStart.getDay());
    const calendarEnd = new Date(endDate);
    calendarEnd.setDate(calendarEnd.getDate() + (6 - calendarEnd.getDay()));
    let currentDate = new Date(calendarStart);
    
    while (currentDate <= calendarEnd) {
      const week: { date: Date; value: number; isCurrentYear: boolean }[] = [];
      for (let i = 0; i < 7; i++) {
        const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`;
        const isCurrentYear = currentDate.getFullYear() === year;
        week.push({
          date: new Date(currentDate),
          value: isCurrentYear ? (data[dateStr] || 0) : 0,
          isCurrentYear,
        });
        currentDate.setDate(currentDate.getDate() + 1);
      }
      result.push(week);
    }
    return result;
  }, [data, year]);

  const monthLabelPositions = useMemo(() => {
    const positions: { month: string; weekIndex: number }[] = [];
    const seen = new Set<number>();
    calendarData.forEach((week, weekIdx) => {
      const firstCurrentDay = week.find(d => d.isCurrentYear);
      if (firstCurrentDay) {
        const month = firstCurrentDay.date.getMonth();
        if (!seen.has(month)) {
          seen.add(month);
          positions.push({ month: MONTHS[month], weekIndex: weekIdx });
        }
      }
    });
    return positions;
  }, [calendarData]);

  useEffect(() => {
    const el = gridContainerRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerWidth(entry.contentRect.width);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const { cellSize, gap } = useMemo(() => {
    const totalWeeks = calendarData.length;
    if (totalWeeks === 0 || containerWidth === 0) return { cellSize: 12, gap: 2 };
    const g = 2;
    const cs = Math.max(4, (containerWidth - g * (totalWeeks - 1)) / totalWeeks);
    return { cellSize: cs, gap: g };
  }, [calendarData.length, containerWidth]);

  const weekStride = cellSize + gap;

  const getColor = (item: { value: number; isCurrentYear: boolean }): string => {
    if (!item.isCurrentYear) return colors.outside;
    if (item.value === 0) return colors.empty;
    if (item.value === 1) return colors.levels[0];
    if (item.value <= 3) return colors.levels[1];
    if (item.value <= 5) return colors.levels[2];
    return colors.levels[3];
  };

  const handleMouseEnter = (date: Date, count: number, isCurrentYear: boolean, event: React.MouseEvent) => {
    if (!isCurrentYear || count === 0) return;
    const formattedDate = date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    setTooltip({
      date: formattedDate,
      value: count,
      x: event.clientX,
      y: event.clientY,
    });
  };

  const handleMouseMove = (event: React.MouseEvent) => {
    if (tooltip) {
      setTooltip(prev => prev ? { ...prev, x: event.clientX, y: event.clientY } : null);
    }
  };

  const handleMouseLeave = () => {
    setTooltip(null);
  };

  const handleClick = (date: Date, value: number, isCurrentYear: boolean) => {
    if (onCellClick && isCurrentYear) {
      const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      onCellClick(dateStr, value);
    }
  };

  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    };
  }, []);

  return (
    <div className="relative p-3 bg-card rounded-lg border border-border">
      {title && (
        <h3 className="text-sm font-medium text-muted-foreground mb-3">
          {title}
        </h3>
      )}
      <div className="flex">
        <div className="flex flex-col mr-2 w-8 mt-5 shrink-0">
          {DAYS.map((day) => (
            <div
              key={day}
              className="text-[10px] text-muted-foreground/60 leading-3 mb-0.5 font-bold uppercase"
              style={{ height: `${cellSize}px`, lineHeight: `${cellSize}px` }}
            >
              {day.slice(0, 1)}
            </div>
          ))}
        </div>
        <div className="flex-1 min-w-0" ref={gridContainerRef}>
          <div className="relative mb-1" style={{ height: '16px' }}>
            {monthLabelPositions.map(({ month, weekIndex }) => (
              <span
                key={month}
                className="absolute text-[10px] text-muted-foreground/60 font-bold uppercase"
                style={{ left: `${weekIndex * weekStride}px` }}
              >
                {month}
              </span>
            ))}
          </div>
          <div style={{ display: 'flex', gap: `${gap}px` }}>
            {calendarData.map((week, weekIdx) => (
              <div key={weekIdx} style={{ display: 'flex', flexDirection: 'column', gap: `${gap}px` }}>
                {week.map((day, dayIdx) => (
                  <div
                    key={dayIdx}
                    className="rounded-sm cursor-pointer transition-all duration-150 hover:scale-125"
                    style={{ 
                      width: `${cellSize}px`,
                      height: `${cellSize}px`,
                      backgroundColor: getColor(day),
                      opacity: day.isCurrentYear ? 1 : 0.3,
                      border: day.value > 0 && day.isCurrentYear 
                        ? 'none' 
                        : day.isCurrentYear 
                          ? '1px dashed var(--border)' 
                          : '1px dashed var(--muted)',
                    }}
                    onMouseEnter={(e) => handleMouseEnter(day.date, day.value, day.isCurrentYear, e)}
                    onMouseMove={handleMouseMove}
                    onMouseLeave={handleMouseLeave}
                    onClick={() => handleClick(day.date, day.value, day.isCurrentYear)}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="flex items-center justify-end mt-3 gap-1">
        <span className="text-[10px] font-bold text-muted-foreground/40 uppercase tracking-widest mr-2">Intensity</span>
        <div className="w-2.5 h-2.5 rounded-sm border border-border/50" style={{ backgroundColor: colors.empty }} />
        <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: colors.levels[0] }} />
        <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: colors.levels[1] }} />
        <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: colors.levels[2] }} />
        <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: colors.levels[3] }} />
      </div>
      {tooltip && typeof document !== 'undefined' && createPortal(
        <div
          className="fixed z-[9999] bg-card text-foreground text-[10px] font-bold uppercase tracking-wider px-3 py-2 rounded-xl shadow-2xl border border-border pointer-events-none"
          style={{
            left: tooltip.x + 15,
            top: tooltip.y - 15,
            transform: 'translateY(-100%)',
            background: 'var(--card)',
          }}
        >
          <div className="text-primary">{tooltip.value} {tooltip.value === 1 ? 'Task' : 'Tasks'}</div>
          <div className="text-muted-foreground/60">{tooltip.date}</div>
        </div>,
        document.body
      )}
    </div>
  );
};
