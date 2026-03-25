import { useState, useEffect } from 'react';
import { format, isSameDay } from 'date-fns';
import Dashboard from './components/Dashboard';
import WorkoutPlan from './components/WorkoutPlan';
import FoodPlan from './components/FoodPlan';
import Progress from './components/Progress';
import Calendar from './components/Calendar';
import Navigation from './components/Navigation';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  
  const [points, setPoints] = useState(() => {
    return parseInt(localStorage.getItem('fitnessAppPoints')) || 0;
  });

  const [programStartDate, setProgramStartDate] = useState(() => {
    let stored = localStorage.getItem('fitnessAppStartDate');
    if (!stored) {
      stored = new Date().toISOString();
      localStorage.setItem('fitnessAppStartDate', stored);
    }
    return stored;
  });

  const [weightLogs, setWeightLogs] = useState(() => {
    const saved = localStorage.getItem('fitnessAppWeightLogs');
    const uWeight = 82;
    if (saved) return JSON.parse(saved);
    return [{ date: format(new Date(), 'MMM dd'), weight: uWeight }];
  });

  const [streakData, setStreakData] = useState(() => {
    const saved = localStorage.getItem('fitnessAppStreakData');
    if (saved) return JSON.parse(saved);
    return { currentStreak: 0, pausedDays: 0, lastActiveDate: null, isFrozenToday: false };
  });

  const [dailyData, setDailyData] = useState(() => {
    const defaultData = {
      date: new Date().toISOString(),
      workoutDone: false,
      meals: { lunch: false, dinner: false },
      waterCount: 0,
      cheatMealEarned: false,
      exercisesCompleted: {},
      exercisesSkipped: {},
      appleHealth: { steps: 0, activeCal: 0, exerciseMin: 0, syncedDate: null }
    };
    
    const stored = localStorage.getItem('fitnessAppDailyData');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (isSameDay(new Date(parsed.date), new Date())) {
        return {
          ...defaultData,
          ...parsed,
          exercisesCompleted: parsed.exercisesCompleted || {},
          exercisesSkipped: parsed.exercisesSkipped || {},
          meals: parsed.meals || defaultData.meals,
          appleHealth: parsed.appleHealth || defaultData.appleHealth
        };
      }
    }
    return defaultData;
  });

  const user = { startWeight: 82, targetWeight: 70, height: 166 };

  // Sync state to local storage
  useEffect(() => { localStorage.setItem('fitnessAppPoints', points.toString()); }, [points]);
  useEffect(() => { localStorage.setItem('fitnessAppDailyData', JSON.stringify(dailyData)); }, [dailyData]);
  useEffect(() => { localStorage.setItem('fitnessAppWeightLogs', JSON.stringify(weightLogs)); }, [weightLogs]);
  useEffect(() => { localStorage.setItem('fitnessAppStreakData', JSON.stringify(streakData)); }, [streakData]);

  // Read URL params for Apple Health sync
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const steps = params.get('steps');
    const cals = params.get('cals');
    const ex = params.get('exercise');
    
    if (steps || cals || ex) {
      setDailyData(prev => ({
        ...prev,
        appleHealth: {
          steps: parseInt(steps) || prev.appleHealth.steps || 0,
          activeCal: parseInt(cals) || prev.appleHealth.activeCal || 0,
          exerciseMin: parseInt(ex) || prev.appleHealth.exerciseMin || 0,
          syncedDate: new Date().toISOString()
        }
      }));
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  const addPoints = (amount) => {
    setPoints(prev => prev + amount);
    if (navigator.vibrate) navigator.vibrate([50, 100, 50]);
  };

  const updateDaily = (updates) => {
    setDailyData(prev => ({ ...prev, ...updates }));
  };

  const completeWorkout = () => {
    if (!dailyData.workoutDone) {
      updateDaily({ workoutDone: true, cheatMealEarned: true });
      addPoints(100);
      
      // Update streak
      setStreakData(prev => {
        let newStreak = prev.currentStreak;
        const today = new Date();
        const lastActive = prev.lastActiveDate ? new Date(prev.lastActiveDate) : null;
        
        if (!lastActive) {
          newStreak = 1;
        } else if (isSameDay(today, lastActive)) {
          // Already counted today
          newStreak = prev.currentStreak;
        } else if (prev.isFrozenToday || Math.abs(today - lastActive) / (1000 * 60 * 60 * 24) <= 1.5) {
          // Freezing preserves streak, or it's consecutive
          newStreak += 1;
        } else {
          // Streak broken
          newStreak = 1;
        }
        
        return {
          ...prev,
          currentStreak: newStreak,
          lastActiveDate: today.toISOString(),
          isFrozenToday: false // Using a workout removes the freeze!
        };
      });

      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification("Workout Complete! 🏆", { body: "You earned 100 points and unlocked a cheat meal!", icon: "/vite.svg" });
      }
    }
  };

  const markOffDay = () => {
    // Shifting programStartDate forward naturally pauses the entire plan progression.
    if (!streakData.isFrozenToday) {
      setStreakData(prev => ({ ...prev, isFrozenToday: true }));
      setProgramStartDate(prev => {
        const nextDay = new Date(prev);
        nextDay.setDate(nextDay.getDate() + 1);
        localStorage.setItem('fitnessAppStartDate', nextDay.toISOString());
        return nextDay.toISOString();
      });
      addPoints(-20);
    }
  };

  const unmarkOffDay = () => {
    if (streakData.isFrozenToday) {
      setStreakData(prev => ({ ...prev, isFrozenToday: false }));
      setProgramStartDate(prev => {
        const prevDay = new Date(prev);
        prevDay.setDate(prevDay.getDate() - 1);
        localStorage.setItem('fitnessAppStartDate', prevDay.toISOString());
        return prevDay.toISOString();
      });
      addPoints(20); // Refund penalty
    }
  };

  const renderContent = () => {
    switch(activeTab) {
      case 'dashboard':
        return <Dashboard dailyData={dailyData} points={points} user={user} programStartDate={programStartDate} setActiveTab={setActiveTab} weightLogs={weightLogs} streakData={streakData} markOffDay={markOffDay} unmarkOffDay={unmarkOffDay} />;
      case 'calendar':
        return <Calendar programStartDate={programStartDate} dailyData={dailyData} streakData={streakData} />;
      case 'workout':
        return <WorkoutPlan dailyData={dailyData} updateDaily={updateDaily} programStartDate={programStartDate} completeWorkout={completeWorkout} addPoints={addPoints} streakData={streakData} />;
      case 'food':
        return <FoodPlan dailyData={dailyData} updateDaily={updateDaily} addPoints={addPoints} />;
      case 'progress':
        return <Progress user={user} addPoints={addPoints} weightLogs={weightLogs} setWeightLogs={setWeightLogs} updateDaily={updateDaily} dailyData={dailyData} />;
      default:
        return <Dashboard dailyData={dailyData} points={points} user={user} programStartDate={programStartDate} setActiveTab={setActiveTab} weightLogs={weightLogs} streakData={streakData} markOffDay={markOffDay} unmarkOffDay={unmarkOffDay} />;
    }
  };

  return (
    <>
      {renderContent()}
      <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />
    </>
  );
}

export default App;
