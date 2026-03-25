import { useMemo } from 'react';
import { format } from 'date-fns';
import { Award, Droplets, Flame, CheckCircle2, MapPin, ChevronRight, Activity, Snowflake, Calendar as CalendarIcon } from 'lucide-react';
import { generateSchedule, getDayRoutine, getDayIndex } from '../utils/schedule';

export default function Dashboard({ dailyData, points, user, programStartDate, setActiveTab, weightLogs, streakData, markOffDay, unmarkOffDay }) {
  const schedulePlan = useMemo(() => generateSchedule(programStartDate), [programStartDate]);
  const currentPlan = getDayRoutine(schedulePlan, new Date());
  const dayIndex = getDayIndex(schedulePlan, new Date());

  const currentW = weightLogs?.[weightLogs.length - 1]?.weight || user.startWeight;
  const progressPercent = Math.max(0, Math.min(100, ((user.startWeight - currentW) / (user.startWeight - user.targetWeight)) * 100));

  const schedule = [
    { time: '07:00 AM', title: 'Wake up & Hydrate', done: dailyData.waterCount > 0, tab: 'food' },
    { time: '08:00 AM', title: 'Start Office', done: new Date().getHours() >= 8, tab: 'dashboard' },
    { time: '01:00 PM', title: 'Lunch (IF Break)', done: dailyData.meals?.lunch, tab: 'food' },
    { time: '06:00 PM', title: 'Dinner / Off Work', done: dailyData.meals?.dinner, tab: 'food' },
    { time: '09:00 PM', title: `Workout (${currentPlan.location} - ${currentPlan.target})`, done: dailyData.workoutDone, tab: 'workout' }
  ];

  return (
    <div className="container animate-slide-up" style={{ paddingBottom: '100px' }}>
      <div className="flex-between" style={{ marginBottom: '20px' }}>
        <div>
          <h2 className="text-secondary" style={{ fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <CalendarIcon size={14} /> Day {dayIndex} of 90 Journey
          </h2>
          <h1 className="text-gradient" style={{ fontSize: '28px' }}>Hello, Champion</h1>
        </div>
        <div className="points-badge" style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'flex-end', background: 'transparent', border: 'none', padding: 0 }}>
          <div style={{ display: 'flex', gap: '6px', background: streakData?.currentStreak > 0 ? 'rgba(239, 68, 68, 0.15)' : 'rgba(251, 191, 36, 0.15)', padding: '6px 12px', borderRadius: '20px', border: streakData?.currentStreak > 0 ? '1px solid rgba(239, 68, 68, 0.3)' : '1px solid rgba(251,191,36,0.3)', alignItems: 'center' }}>
            {streakData?.currentStreak > 0 ? <Flame size={18} color="#EF4444" /> : <Award size={18} color="#FBBF24" />}
            <span style={{ color: streakData?.currentStreak > 0 ? '#EF4444' : '#FBBF24', fontWeight: 'bold' }}>
              {streakData?.currentStreak > 0 ? `${streakData.currentStreak} Streak!` : `${points} pts`}
            </span>
          </div>
          <button className="btn btn-outline" style={{ fontSize: '10px', padding: '4px 8px', borderRadius: '12px' }} onClick={() => setActiveTab('progress')}>
            <Activity size={12} /> Sync Watch
          </button>
        </div>
      </div>
      
      {streakData?.isFrozenToday ? (
        <div className="glass-panel text-center" style={{ marginBottom: '24px', background: 'rgba(56, 189, 248, 0.1)', border: '1px solid rgba(56, 189, 248, 0.3)' }}>
          <Snowflake size={32} color="#38BDF8" style={{ margin: '0 auto 8px' }} />
          <h3 style={{ color: '#38BDF8' }}>Rest Day Initialized</h3>
          <p className="text-secondary" style={{ fontSize: '13px', marginBottom: '16px' }}>Your 90-day plan has shifted automatically. Enjoy the recovery!</p>
          <button className="btn" style={{ fontSize: '11px', padding: '6px 16px', background: 'rgba(255, 255, 255, 0.1)', width: 'auto', display: 'inline-block' }} onClick={unmarkOffDay}>
            Undo Rest Day 🔄
          </button>
        </div>
      ) : (
        <div className="glass-panel" style={{ marginBottom: '24px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, height: '4px', width: `${progressPercent}%`, background: 'var(--success-gradient)', transition: 'width 1s ease-out' }} />
          
          <div className="flex-between">
            <h3 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Award className="text-success" size={20} />
              Target: 70kg (June 30)
            </h3>
            <button className="btn" style={{ fontSize: '10px', padding: '6px 10px', background: 'rgba(255, 255, 255, 0.1)' }} onClick={markOffDay}>
              <Snowflake size={12} /> Pause Plan Today
            </button>
          </div>
        <div className="flex-between" style={{ marginBottom: '16px' }}>
          <div className="flex-col gap-2">
            <span className="text-secondary" style={{ fontSize: '14px' }}>Current Weight</span>
            <span style={{ fontSize: '28px', fontWeight: 'bold', color: 'var(--primary-color)' }}>{currentW} kg</span>
          </div>
          <div className="circle-progress-wrapper" style={{ width: '60px', height: '60px' }}>
            <svg viewBox="0 0 100 100" className="circle-progress-svg">
              <defs>
                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#10B981" />
                  <stop offset="100%" stopColor="#34D399" />
                </linearGradient>
              </defs>
              <circle cx="50" cy="50" r="40" className="circle-progress-bg" />
              <circle 
                cx="50" cy="50" r="40" 
                className="circle-progress-value" 
                strokeDasharray={`${(schedule.filter(s => s.done).length / schedule.length) * 251} 251`}
              />
            </svg>
            <span style={{ position: 'absolute', fontSize: '12px', fontWeight: 'bold' }}>
              {Math.round((schedule.filter(s => s.done).length / schedule.length) * 100)}%
            </span>
          </div>
        </div>
        <p className="text-secondary" style={{ fontSize: '13px', borderTop: '1px solid var(--border-color)', paddingTop: '12px', fontStyle: 'italic' }}>
          "Every task completed today pushes you closer to exactly {user.targetWeight}kg."
        </p>
      </div>
      )}

      {!streakData?.isFrozenToday && (
        <>
          <h3 style={{ marginBottom: '16px' }}>Daily Tasks</h3>
          <div className="flex-col gap-3">
            {schedule.map((item, index) => (
              <div 
                key={index} 
                className="glass-panel flex-between" 
                style={{ padding: '16px', cursor: 'pointer', transition: 'background 0.2s', border: item.done ? '1px solid var(--success-color)' : '1px solid var(--border-color)' }}
                onClick={() => setActiveTab(item.tab)}
              >
                <div className="flex-col gap-1">
                  <span className="text-secondary" style={{ fontSize: '12px' }}>{item.time}</span>
                  <span style={{ fontWeight: '500', color: item.done ? 'var(--text-secondary)' : 'var(--text-primary)', textDecoration: item.done ? 'line-through' : 'none' }}>
                    {item.title}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  {item.done ? (
                    <CheckCircle2 color="var(--success-color)" size={24} />
                  ) : (
                    <div style={{ width: '24px', height: '24px', borderRadius: '50%', border: '2px solid var(--border-color)' }} />
                  )}
                  {item.tab !== 'dashboard' && <ChevronRight size={18} color="var(--text-secondary)" />}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
