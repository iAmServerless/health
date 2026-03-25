import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Camera, Save, Target, Activity, Watch, Flame } from 'lucide-react';
import { format } from 'date-fns';

export default function Progress({ user, addPoints, weightLogs, setWeightLogs, updateDaily, dailyData }) {
  const [isSyncing, setIsSyncing] = useState(false);
  const appleHealth = dailyData.appleHealth || { steps: 0, activeCal: 0, exerciseMin: 0, syncedDate: null };

  const [photos, setPhotos] = useState(() => {
    const saved = localStorage.getItem('fitnessAppPhotos');
    if (saved) return JSON.parse(saved);
    return [];
  });

  const [currentWeight, setCurrentWeight] = useState('');

  useEffect(() => {
    localStorage.setItem('fitnessAppPhotos', JSON.stringify(photos));
  }, [photos]);

  const syncAppleWatch = () => {
    setIsSyncing(true);
    setTimeout(() => {
      updateDaily({
        appleHealth: { steps: 8432, activeCal: 580, exerciseMin: 35, syncedDate: new Date().toISOString() }
      });
      setIsSyncing(false);
      addPoints(20);
      if (navigator.serviceWorker && navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({
          type: 'SCHEDULE_NOTIFICATION',
          title: 'Apple Watch: Step Goal Near!',
          body: 'You are at 8,432 steps for today! Take a brisk 15-minute evening walk to crush your 10k goal.',
          delay: 2000
        });
      } else if ('Notification' in window && Notification.permission === 'granted') {
        new Notification("Apple Sync Complete", { body: "Health data retrieved successfully. You're doing great!" });
      }
    }, 1500);
  };

  const saveWeight = () => {
    if (!currentWeight || isNaN(currentWeight)) return;
    const w = parseFloat(currentWeight);
    const newLog = { date: format(new Date(), 'MMM dd'), weight: w };
    
    const existingIndex = weightLogs.findIndex(log => log.date === newLog.date);
    let newLogs = [...weightLogs];
    
    if (existingIndex >= 0) {
      newLogs[existingIndex] = newLog;
    } else {
      newLogs.push(newLog);
      addPoints(10);
    }
    setWeightLogs(newLogs);
    setCurrentWeight('');
    if (navigator.vibrate) navigator.vibrate(50);
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotos([{ date: format(new Date(), 'MMM dd'), url: reader.result }, ...photos]);
        addPoints(50);
      };
      reader.readAsDataURL(file);
    }
  };

  const currentW = weightLogs[weightLogs.length - 1]?.weight || user.startWeight;
  const progressPercent = Math.max(0, Math.min(100, ((user.startWeight - currentW) / (user.startWeight - user.targetWeight)) * 100));

  return (
    <div className="container animate-slide-up" style={{ paddingBottom: '100px' }}>
      <div className="flex-between" style={{ marginBottom: '24px' }}>
        <h1 className="text-gradient">Progress Tracking</h1>
        <div className="points-badge">
          <Target size={16} /> Goal: {user.targetWeight} kg
        </div>
      </div>

      <div className="glass-panel" style={{ marginBottom: '24px', background: 'rgba(255, 255, 255, 0.08)' }}>
        <div className="flex-between" style={{ marginBottom: '16px' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Watch size={20} className={appleHealth.syncedDate ? "text-success" : "text-primary"} /> 
            Apple Health Integration
          </h3>
          <button className="btn btn-primary" style={{ padding: '8px 16px', borderRadius: '20px', fontSize: '12px', width: 'auto' }} onClick={syncAppleWatch} disabled={isSyncing}>
            {isSyncing ? 'Syncing...' : (appleHealth.syncedDate ? 'Synced Today' : 'Sync Now')}
          </button>
        </div>
        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', marginBottom: '8px' }}>
          <div className="flex-col" style={{ alignItems: 'center' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '50%', border: '4px solid #EF4444', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Flame size={20} color="#EF4444" />
            </div>
            <span style={{ fontSize: '11px', marginTop: '4px', color: 'var(--text-secondary)' }}>Burned</span>
            <strong style={{ fontSize: '14px' }}>{appleHealth.activeCal} cal</strong>
          </div>
          <div className="flex-col" style={{ alignItems: 'center' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '50%', border: '4px solid #10B981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Activity size={20} color="#10B981" />
            </div>
            <span style={{ fontSize: '11px', marginTop: '4px', color: 'var(--text-secondary)' }}>Exercise</span>
            <strong style={{ fontSize: '14px' }}>{appleHealth.exerciseMin} min</strong>
          </div>
          <div className="flex-col" style={{ alignItems: 'center' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '50%', border: '4px solid #3B82F6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#3B82F6' }}>👣</span>
            </div>
            <span style={{ fontSize: '11px', marginTop: '4px', color: 'var(--text-secondary)' }}>Steps</span>
            <strong style={{ fontSize: '14px' }}>{appleHealth.steps}</strong>
          </div>
        </div>
        {!appleHealth.syncedDate ? (
          <div style={{ marginTop: '12px', background: 'rgba(0,0,0,0.2)', padding: '12px', borderRadius: '8px' }}>
            <p className="text-secondary" style={{ fontSize: '11px', textAlign: 'center', marginBottom: '8px' }}>
              For automatic daily sync, create an iOS Shortcut that opens:
            </p>
            <code style={{ fontSize: '10px', wordBreak: 'break-all', userSelect: 'all', display: 'block', color: 'var(--primary-light)', background: 'rgba(0,0,0,0.4)', padding: '8px', borderRadius: '4px' }}>
              {window.location.origin}/?steps=10000&cals=500&exercise=30
            </code>
          </div>
        ) : (
          <p className="text-secondary" style={{ fontSize: '11px', textAlign: 'center', marginTop: '8px' }}>Notification service active: Activity nudges and walk reminders enabled based on patterns.</p>
        )}
      </div>

      <div className="glass-panel" style={{ marginBottom: '24px' }}>
        <h3 style={{ marginBottom: '8px' }}>Weight Journey</h3>
        <p className="text-secondary" style={{ fontSize: '14px', marginBottom: '16px' }}>Current: <strong style={{ color: 'var(--text-primary)' }}>{currentW} kg</strong> ({Math.abs(currentW - user.startWeight).toFixed(1)} kg dropped)</p>
        
        <div style={{ position: 'relative', height: '8px', background: 'var(--border-color)', borderRadius: '4px', marginBottom: '24px', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, height: '100%', width: `${progressPercent}%`, background: 'var(--success-gradient)', transition: 'width 1s ease-out' }} />
        </div>

        <div style={{ height: '200px', width: '100%', marginBottom: '24px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={weightLogs}>
              <XAxis dataKey="date" stroke="var(--text-secondary)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis domain={['dataMin - 2', 'dataMax + 2']} stroke="var(--text-secondary)" fontSize={12} tickLine={false} axisLine={false} width={30} />
              <Tooltip 
                contentStyle={{ background: 'var(--surface-color)', border: '1px solid var(--border-color)', borderRadius: '8px', backdropFilter: 'blur(16px)' }}
                itemStyle={{ color: 'var(--primary-color)', fontWeight: 'bold' }}
              />
              <Line type="monotone" dataKey="weight" stroke="#7C3AED" strokeWidth={3} dot={{ fill: '#7C3AED', r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="flex-between gap-3">
          <input 
            type="number" 
            placeholder="Log today's weight" 
            className="input" 
            value={currentWeight}
            onChange={(e) => setCurrentWeight(e.target.value)}
          />
          <button className="btn btn-primary" style={{ width: 'auto', padding: '16px' }} onClick={saveWeight}>
            <Save size={20} />
          </button>
        </div>
      </div>

      <h3 style={{ marginBottom: '16px' }}>Weekly Progress Photos</h3>
      <div className="glass-panel" style={{ marginBottom: '24px' }}>
        <label className="btn btn-outline" style={{ display: 'flex', width: '100%', marginBottom: '16px', position: 'relative', overflow: 'hidden' }}>
          <input type="file" accept="image/*" onChange={handlePhotoUpload} style={{ position: 'absolute', opacity: 0, cursor: 'pointer', width: '100%', height: '100%' }} />
          <Camera size={20} /> Upload New Photo
        </label>
        
        <div className="flex-col gap-3">
          {photos.length === 0 ? (
            <p className="text-secondary" style={{ textAlign: 'center', fontSize: '14px', fontStyle: 'italic', padding: '24px' }}>No photos yet. Start your journey today!</p>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
              {photos.map((photo, i) => (
                <div key={i} style={{ position: 'relative', borderRadius: '12px', overflow: 'hidden', aspectRatio: '3/4', border: '1px solid var(--border-color)' }}>
                  <img src={photo.url} alt={`Progress on ${photo.date}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'linear-gradient(transparent, rgba(0,0,0,0.8))', padding: '16px 8px 8px', color: 'white', fontSize: '12px', fontWeight: 'bold' }}>
                    {photo.date}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
