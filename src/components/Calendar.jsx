import { useMemo } from 'react';
import { format, addDays, isSameDay } from 'date-fns';
import { generateSchedule } from '../utils/schedule';
import { MapPin, Target } from 'lucide-react';

export default function Calendar({ programStartDate, dailyData }) {
  const schedule = useMemo(() => generateSchedule(programStartDate), [programStartDate]);
  
  // Show only 7 days down up to 14 days, no point showing 90 days all at once
  // Just show the current week context
  const today = new Date();
  
  return (
    <div className="container animate-slide-up" style={{ paddingBottom: '100px' }}>
      <div style={{ marginBottom: '24px' }}>
        <h1 className="text-gradient" style={{ fontSize: '28px' }}>Your 90-Day Journey</h1>
        <p className="text-secondary" style={{ fontSize: '14px', marginTop: '4px' }}>
          Follow this plan closely. Mostly home workouts with 2 gym days a week.
        </p>
      </div>

      <div className="flex-col gap-4">
        {schedule.slice(0, 14).map((day, i) => {
          const isToday = isSameDay(day.date, today);
          const isPast = day.date < today && !isToday;
          
          return (
            <div 
              key={i} 
              className="glass-panel" 
              style={{ 
                opacity: isPast ? 0.6 : 1,
                border: isToday ? '1px solid var(--primary-color)' : '1px solid var(--border-color)',
                boxShadow: isToday ? '0 0 20px rgba(124, 58, 237, 0.1)' : 'none'
              }}
            >
              <div className="flex-between" style={{ marginBottom: '12px' }}>
                <div>
                  <h3 style={{ fontSize: '16px', color: isToday ? 'var(--primary-color)' : 'var(--text-primary)' }}>
                    Day {day.dayIndex + 1}
                  </h3>
                  <span className="text-secondary" style={{ fontSize: '13px' }}>
                    {format(day.date, 'EEEE, MMM do')}
                  </span>
                </div>
                {isToday && (
                  <span className="points-badge" style={{ fontSize: '12px', padding: '4px 8px' }}>TODAY</span>
                )}
              </div>
              
              <div className="flex-col gap-2" style={{ background: 'rgba(0,0,0,0.2)', padding: '12px', borderRadius: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
                  <MapPin size={16} className={day.location === 'Home' ? 'text-primary' : 'text-success'} />
                  <strong>Location:</strong> {day.location}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
                  <Target size={16} className="text-primary" />
                  <strong>Target:</strong> {day.target}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ textAlign: 'center', marginTop: '24px', color: 'var(--text-secondary)' }}>
        <p>... plan extends automatically for 3 months (90 days) ...</p>
      </div>
    </div>
  );
}
