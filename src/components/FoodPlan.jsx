import { useState } from 'react';
import { Droplets, Lock, Unlock, CheckCircle2, Circle, Coffee, UtensilsCrossed } from 'lucide-react';

export default function FoodPlan({ dailyData, updateDaily, addPoints }) {
  const healthyMenu = [
    "Dal chawal", "Rajma chawal", "Chole chawal", "Paneer chawal", "Kadhi chawal", 
    "Kichadi", "Dosa", "Idli", "Basen chilla", "Poha", "Daliya", "Sandwich",
    "Aloo/Paneer paratha", "Moong/Urad/Mix dal roti", "Simla mirch roti", 
    "Kashmiri dam aloo", "Matter paneer", "Dal makhni", "White paneer"
  ];

  const cheatMenu = [
    "Chole bhatura", "Pizza", "Samosa", "Chaat", "Pao Bhaji", "Dahi bade",
    "Sahi paneer", "Butter masala", "Khoya paneer", "Malai kofta",
    "American cheese corn", "Chilli paneer", "Khadai paneer", "Badmi"
  ];

  const toggleMeal = (mealType) => {
    const isDone = dailyData.meals[mealType];
    updateDaily({
      meals: { ...dailyData.meals, [mealType]: !isDone }
    });
    if (!isDone) {
      addPoints(10);
      if (navigator.vibrate) navigator.vibrate(50);
    } else {
      addPoints(-10);
    }
  };

  const drinkWater = () => {
    updateDaily({ waterCount: dailyData.waterCount + 1 });
    addPoints(5);
    if (navigator.vibrate) navigator.vibrate(50);
  };

  const unDrinkWater = () => {
    if (dailyData.waterCount <= 0) return;
    updateDaily({ waterCount: dailyData.waterCount - 1 });
    addPoints(-5);
  };

  return (
    <div className="container animate-slide-up" style={{ paddingBottom: '100px' }}>
      <h1 className="text-gradient" style={{ marginBottom: '24px' }}>Food & Hydration</h1>

      {/* Water Tracking */}
      <div className="glass-panel" style={{ marginBottom: '24px' }}>
        <div className="flex-between">
          <div className="flex-col gap-1">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Droplets className="text-primary" size={20} />
              Water Tracker
            </h3>
            <span className="text-secondary" style={{ fontSize: '14px' }}>
              Goal: 8 Glasses • {dailyData.waterCount} drank
            </span>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button className="btn btn-outline" style={{ padding: '8px', borderRadius: '50px', width: '36px' }} onClick={unDrinkWater}>
              -
            </button>
            <button className="btn btn-outline" style={{ padding: '8px 16px', borderRadius: '50px' }} onClick={drinkWater}>
              +1 Glass
            </button>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '8px', marginTop: '16px', flexWrap: 'wrap' }}>
          {[...Array(8)].map((_, i) => (
            <div 
              key={i} 
              style={{
                width: '32px', height: '32px', borderRadius: '50%',
                background: i < dailyData.waterCount ? 'var(--primary-gradient)' : 'transparent',
                border: '2px solid var(--primary-color)',
                opacity: i < dailyData.waterCount ? 1 : 0.3
              }}
            />
          ))}
        </div>
      </div>

      {/* Nutritional Prescription */}
      <h3 style={{ marginBottom: '16px' }}>1400 kcal Science-Diet Target</h3>
      <div className="glass-panel" style={{ marginBottom: '24px' }}>
        <p className="text-secondary" style={{ fontSize: '13px', marginBottom: '16px' }}>
          *To hit 70kg in 14 weeks, your target is ~1400-1500 kcal/day while getting 80g+ protein to preserve muscle.
        </p>
        {[
          { 
            key: 'lunch', 
            icon: <UtensilsCrossed size={18}/>, 
            label: 'Lunch (12:00 PM - 2:00 PM) ~ 500 kcal',
            recommendation: 'Choose ONE: 1 Katori Dal/Rajma/Chole + 1 Katori Rice + 100g Curd OR 2 Paneer/Dal Parathas OR 3 Dosa with Sambar.'
          },
          { 
            key: 'dinner', 
            icon: <UtensilsCrossed size={18}/>, 
            label: 'Dinner (6:00 PM) ~ 400 kcal',
            recommendation: 'Choose ONE: 1 Katori Kadhi/Sabji + 2 Roti OR 1 Bowl Khichdi/Daliya/Poha OR 2 Besan/Dal Chillas.' 
          }
        ].map((meal) => (
          <div key={meal.key} className="flex-col" style={{ padding: '16px 0', borderBottom: '1px solid var(--border-color)' }}>
            <div className="flex-between" style={{ marginBottom: '8px' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold', color: dailyData.meals[meal.key] ? 'var(--text-secondary)' : 'var(--text-primary)' }}>
                {meal.icon} {meal.label}
              </span>
              <button 
                className="btn" 
                style={{ padding: '4px', background: 'transparent' }}
                onClick={() => toggleMeal(meal.key)}
              >
                {dailyData.meals[meal.key] ? 
                  <CheckCircle2 color="var(--success-color)" size={24} /> : 
                  <Circle color="var(--text-secondary)" size={24} />
                }
              </button>
            </div>
            <p className="text-secondary" style={{ fontSize: '14px', fontStyle: 'italic', paddingLeft: '26px' }}>
              {meal.recommendation}
            </p>
          </div>
        ))}
        <div style={{ padding: '12px 0 0 0' }}>
          <p className="text-secondary" style={{ fontSize: '13px' }}>
            <strong style={{color: 'var(--text-primary)'}}>Mandatory Snack (~200 kcal):</strong> 1 scoop Whey Protein OR 100g roasted Paneer to hit your protein goal!
          </p>
        </div>
      </div>

      {/* Menus */}
      <h3 style={{ marginBottom: '16px' }}>Healthy Menu (Allowed)</h3>
      <div className="glass-panel text-secondary" style={{ marginBottom: '24px', fontSize: '14px', lineHeight: '1.8' }}>
        {healthyMenu.join(', ')}
      </div>

      <h3 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        {dailyData.cheatMealEarned ? <Unlock className="text-success" size={20} /> : <Lock color="var(--danger-color)" size={20} />}
        Cheat Menu (Reward)
      </h3>
      
      {!dailyData.cheatMealEarned ? (
        <div className="glass-panel flex-col gap-3" style={{ background: 'rgba(239, 68, 68, 0.05)', borderColor: 'rgba(239, 68, 68, 0.2)', alignItems: 'center', textAlign: 'center' }}>
          <Lock color="var(--danger-color)" size={32} style={{ opacity: 0.5 }} />
          <p className="text-secondary" style={{ fontSize: '14px' }}>
            Complete your daily workout of 1 hour to unlock these high-calorie foods as a reward!
          </p>
        </div>
      ) : (
        <div className="glass-panel text-primary animate-slide-up" style={{ fontSize: '14px', lineHeight: '1.8', border: '1px solid var(--success-color)', background: 'rgba(16, 185, 129, 0.05)' }}>
          <p style={{ fontWeight: 'bold', color: 'var(--success-color)', marginBottom: '8px' }}>
            🎉 Reward Unlocked! Pick one cheat meal for today:
          </p>
          {cheatMenu.join(', ')}
        </div>
      )}
    </div>
  );
}
