import { useState, useMemo } from 'react';
import { Play, Check, X, Trophy, Activity, RotateCcw } from 'lucide-react';
import { generateSchedule, getDayRoutine } from '../utils/schedule';

export default function WorkoutPlan({ dailyData, updateDaily, completeWorkout, programStartDate, addPoints }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const schedule = useMemo(() => generateSchedule(programStartDate), [programStartDate]);
  const currentPlan = getDayRoutine(schedule, new Date());

  const handleExercise = (exId, status) => {
    const isCurrentlyDone = dailyData.exercisesCompleted[exId];
    const isCurrentlySkipped = dailyData.exercisesSkipped[exId];
    
    const newCompleted = { ...dailyData.exercisesCompleted };
    const newSkipped = { ...dailyData.exercisesSkipped };

    if (status === 'done') {
      newCompleted[exId] = true;
      delete newSkipped[exId];
      if (!isCurrentlyDone) {
        addPoints(5); // points for real execution
        if (navigator.vibrate) navigator.vibrate(50);
      }
    } else if (status === 'skip') {
      newSkipped[exId] = true;
      delete newCompleted[exId];
    } else if (status === 'revert') {
      delete newCompleted[exId];
      delete newSkipped[exId];
    }

    updateDaily({
      exercisesCompleted: newCompleted,
      exercisesSkipped: newSkipped
    });

    // Check if all exercises are processed
    const totalProcessed = Object.keys(newCompleted).length + Object.keys(newSkipped).length;
    if (totalProcessed === currentPlan.exercises.length && totalProcessed > 0 && !dailyData.workoutDone) {
      completeWorkout(); // This locks in completion
    }
  };

  return (
    <div className="container animate-slide-up" style={{ paddingBottom: '100px' }}>
      <div className="flex-between" style={{ marginBottom: '24px' }}>
        <div>
          <h1 className="text-gradient" style={{ fontSize: '28px' }}>Day {currentPlan.dayIndex + 1}</h1>
          <p className="text-secondary" style={{ fontSize: '14px' }}>Target: {currentPlan.target}</p>
        </div>
        {dailyData.workoutDone && (
          <div className="points-badge" style={{ background: 'rgba(16, 185, 129, 0.2)' }}>
            <Trophy color="var(--success-color)" size={16} />
            <span className="text-success">Finished!</span>
          </div>
        )}
      </div>

      <div className="glass-panel" style={{ marginBottom: '24px' }}>
        <p className="text-secondary" style={{ marginBottom: '16px' }}>
          <strong>Location:</strong> {currentPlan.location} <br/>
          {currentPlan.description}
        </p>

        <div className="video-container" style={{ position: 'relative', overflow: 'hidden', paddingTop: '56.25%', borderRadius: '12px', marginBottom: '16px', border: '1px solid var(--border-color)' }}>
          {isPlaying ? (
            <iframe 
              style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
              src={`https://www.youtube.com/embed/${currentPlan.videoId}?autoplay=1`} 
              title="YouTube video player" 
              frameBorder="0" 
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
              allowFullScreen>
            </iframe>
          ) : (
            <div 
              style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-color)', cursor: 'pointer' }}
              onClick={() => setIsPlaying(true)}
            >
              <Activity size={48} color="var(--primary-color)" style={{ marginBottom: '12px' }} />
              <button className="btn btn-primary" style={{ borderRadius: '40px', padding: '12px 32px' }}>
                <Play fill="white" size={18} /> Play Video Guide
              </button>
            </div>
          )}
        </div>
        
        <p className="text-secondary" style={{ marginBottom: '16px', fontSize: '14px' }}>
          <strong>Equipment needed:</strong> {currentPlan.equipment.join(', ')}
        </p>
        
        <h3 style={{ marginBottom: '12px', fontSize: '18px', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>Exercises:</h3>
        <ul style={{ listStyle: 'none', paddingLeft: 0 }} className="flex-col gap-4">
          {currentPlan.exercises.map((ex, idx) => {
            const isDone = dailyData.exercisesCompleted[ex.id];
            const isSkipped = dailyData.exercisesSkipped[ex.id];
            
            return (
              <li key={idx} className="glass-panel" style={{ padding: '12px', opacity: isSkipped ? 0.6 : 1, border: isDone ? '1px solid var(--success-color)' : '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div className="flex-between">
                    <span style={{ fontSize: '16px', fontWeight: 'bold' }}>{ex.name}</span>
                    <span className="text-secondary" style={{ fontSize: '14px' }}>{ex.sets}</span>
                  </div>
                  
                  <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                    {!isDone && !isSkipped && (
                      <>
                        <button className="btn btn-outline" style={{ flex: 1, padding: '8px' }} onClick={() => handleExercise(ex.id, 'done')}>
                          <Check size={16} /> Done
                        </button>
                        <button className="btn" style={{ background: 'rgba(239,68,68,0.1)', color: 'var(--danger-color)', flex: 1, padding: '8px' }} onClick={() => handleExercise(ex.id, 'skip')}>
                          <X size={16} /> Skip
                        </button>
                      </>
                    )}
                    {isDone && (
                      <div className="flex-between" style={{ width: '100%' }}>
                        <span className="text-success flex-between gap-1"><Check size={16} /> Completed</span>
                        <button className="btn text-secondary" style={{ padding: '4px', background: 'transparent' }} onClick={() => handleExercise(ex.id, 'revert')}>
                          <RotateCcw size={14} /> Revert
                        </button>
                      </div>
                    )}
                    {isSkipped && (
                      <div className="flex-between" style={{ width: '100%' }}>
                        <span style={{ color: 'var(--danger-color)' }} className="flex-between gap-1"><X size={16} /> Skipped</span>
                        <button className="btn text-secondary" style={{ padding: '4px', background: 'transparent' }} onClick={() => handleExercise(ex.id, 'revert')}>
                          <RotateCcw size={14} /> Revert
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
