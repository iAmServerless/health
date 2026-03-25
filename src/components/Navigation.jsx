import { Home, CalendarDays, Dumbbell, Utensils, TrendingUp } from 'lucide-react';

export default function Navigation({ activeTab, setActiveTab }) {
  return (
    <nav className="bottom-nav">
      <button 
        className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
        onClick={() => setActiveTab('dashboard')}
      >
        <Home className="nav-icon" />
        <span>Home</span>
      </button>

      <button 
        className={`nav-item ${activeTab === 'calendar' ? 'active' : ''}`}
        onClick={() => setActiveTab('calendar')}
      >
        <CalendarDays className="nav-icon" />
        <span>Plan</span>
      </button>
      
      <button 
        className={`nav-item ${activeTab === 'workout' ? 'active' : ''}`}
        onClick={() => setActiveTab('workout')}
      >
        <Dumbbell className="nav-icon" />
        <span>Workout</span>
      </button>

      <button 
        className={`nav-item ${activeTab === 'food' ? 'active' : ''}`}
        onClick={() => setActiveTab('food')}
      >
        <Utensils className="nav-icon" />
        <span>Food</span>
      </button>

      <button 
        className={`nav-item ${activeTab === 'progress' ? 'active' : ''}`}
        onClick={() => setActiveTab('progress')}
      >
        <TrendingUp className="nav-icon" />
        <span>Progress</span>
      </button>
    </nav>
  );
}
