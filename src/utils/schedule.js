import { differenceInDays, addDays, startOfDay } from 'date-fns';

// 12 Weeks (84 days) roughly 3 months
export const generateSchedule = (startDate) => {
  const schedule = [];
  const start = startOfDay(new Date(startDate));

  const homeVideos = [
    "vw1pUqK6gXw", // Example 1
    "ml6cT4AZdqI", // Example 2
    "cbKkB3OAUGU", // Example 3
    "UBMk30rjy0o"  // Example 4
  ];

  const gymVideos = [
    "y1r9toLQGMg", // Example Gym
    "U0bhE67HuG8",
    "9PnmE7bXN-g"
  ];

  const coreVideos = [
    "DvdJ0z_L1G8", // Core
    "dJlFmxiL11s"
  ];

  const legVideos = [
    "qZXxwU81lEQ"
  ];

  const routines = [
    {
      location: 'Home',
      target: 'Full Body Burn',
      description: 'Burn fat and get moving with this full body circuit.',
      equipment: ['Yoga Mat', 'Jump Rope'],
      exercises: [
        { name: 'Warmup Jog / Jumping Jacks', sets: '5 mins' },
        { name: 'Bodyweight Squats', sets: '3 sets of 15' },
        { name: 'Modified Push-ups', sets: '3 sets of 8-10' },
        { name: 'Alternating Lunges', sets: '3 sets of 10/leg' },
        { name: 'Plank', sets: '3 sets of 30 seconds' }
      ],
      videoPool: homeVideos
    },
    {
      location: 'Gym',
      target: 'Chest, Shoulders & Triceps',
      description: 'Basic machine push day to build upper body strength safely.',
      equipment: ['Chest Press', 'Shoulder Press', 'Dumbbells'],
      exercises: [
        { name: 'Treadmill Walk', sets: '10 mins warmup' },
        { name: 'Machine Chest Press', sets: '3 sets of 12' },
        { name: 'Machine Shoulder Press', sets: '3 sets of 12' },
        { name: 'Dumbbell Lateral Raises (2.5kg)', sets: '3 sets of 15' },
        { name: 'Tricep Rope Pushdowns', sets: '3 sets of 12' }
      ],
      videoPool: gymVideos
    },
    {
      location: 'Home',
      target: 'Core & Mobility',
      description: 'Strengthen the core and reduce fat.',
      equipment: ['Yoga Mat'],
      exercises: [
        { name: 'Cat-Cow Stretch', sets: '2 mins' },
        { name: 'Crunches / Situps', sets: '3 sets of 15' },
        { name: 'Leg Raises', sets: '3 sets of 12' },
        { name: 'Russian Twists', sets: '3 sets of 20' },
        { name: 'Bird-Dog', sets: '3 sets of 10/side' }
      ],
      videoPool: coreVideos
    },
    {
      location: 'Home',
      target: 'Legs & Glutes',
      description: 'Lower body focus using your 2.5kg dumbbell.',
      equipment: ['Yoga Mat', '2.5kg Dumbbell'],
      exercises: [
        { name: 'High Knees', sets: '2 mins' },
        { name: 'Goblet Squats (with Dumbbell)', sets: '3 sets of 15' },
        { name: 'Glute Bridges', sets: '3 sets of 15' },
        { name: 'Dumbbell RDLs', sets: '3 sets of 12' },
        { name: 'Wall Sit', sets: '3 sets of 30 seconds' }
      ],
      videoPool: legVideos
    },
    {
      location: 'Gym',
      target: 'Back, Biceps & Cardio',
      description: 'Pulling movements and an extended fat burn session.',
      equipment: ['Lat Pulldown', 'Smartcross', 'Low Back Machine'],
      exercises: [
        { name: 'Smartcross (Elliptical)', sets: '15 mins moderate' },
        { name: 'Lat Pulldown Machine', sets: '3 sets of 12' },
        { name: 'Seated Cable Row', sets: '3 sets of 12' },
        { name: 'Low Back Extension Machine', sets: '3 sets of 12' },
        { name: 'Dumbbell Bicep Curls', sets: '3 sets of 15' }
      ],
      videoPool: gymVideos
    },
    {
      location: 'Home',
      target: 'HIIT / Sweat Session',
      description: 'Intense and short fat-loss session.',
      equipment: ['Yoga Mat'],
      exercises: [
        { name: 'Burpees or Sprawls', sets: '3 sets of 10' },
        { name: 'Mountain Climbers', sets: '3 sets of 20' },
        { name: 'Jump Rope (Simulated)', sets: '3 sets of 1 min' },
        { name: 'Bicycle Crunches', sets: '3 sets of 20' }
      ],
      videoPool: homeVideos
    },
    {
      location: 'Home',
      target: 'Rest / Active Recovery',
      description: 'Take it easy today. Go for a walk or do some stretching.',
      equipment: ['None'],
      exercises: [
        { name: 'Outdoor Walk', sets: '30 mins' },
        { name: 'Full Body Stretching', sets: '10 mins' }
      ],
      videoPool: ['_kVypX8bJQU'] // Stretching video
    }
  ];

  for (let i = 0; i < 90; i++) {
    const d = addDays(start, i);
    const dayOfWeek = d.getDay(); // 0 is Sunday, 1 is Monday...
    
    // Pattern: 
    // Mon(1): Home Full Body (0)
    // Tue(2): Gym Chest (1)
    // Wed(3): Home Core (2)
    // Thu(4): Home Legs (3)
    // Fri(5): Gym Back (4)
    // Sat(6): Home HIIT (5)
    // Sun(0): Rest (6)
    
    let routineIndex = 0;
    if (dayOfWeek === 1) routineIndex = 0;
    else if (dayOfWeek === 2) routineIndex = 1;
    else if (dayOfWeek === 3) routineIndex = 2;
    else if (dayOfWeek === 4) routineIndex = 3;
    else if (dayOfWeek === 5) routineIndex = 4;
    else if (dayOfWeek === 6) routineIndex = 5;
    else if (dayOfWeek === 0) routineIndex = 6;

    const routine = routines[routineIndex];
    // Rotate video based on week
    const weekNum = Math.floor(i / 7);
    const videoId = routine.videoPool[weekNum % routine.videoPool.length];

    // To add novelty, we can increment sets/reps or mix exercise slightly on later weeks
    // For now, varying the video is good enough novelty, plus text indicates progression.

    schedule.push({
      dayIndex: i,
      date: d,
      location: routine.location,
      target: routine.target,
      description: routine.description,
      equipment: routine.equipment,
      exercises: routine.exercises.map((ex, exIdx) => ({
        id: `ex-${i}-${exIdx}`,
        name: ex.name,
        sets: (weekNum > 4 && i % 7 !== 0) ? ex.sets.replace('3 sets', '4 sets') : ex.sets // Progressive overload
      })),
      videoId: videoId
    });
  }

  return schedule;
};

export const getDayRoutine = (schedule, targetDate) => {
  let diff = differenceInDays(startOfDay(targetDate), startOfDay(schedule[0].date));
  if (diff < 0) return schedule[0];
  if (diff >= schedule.length) return schedule[schedule.length - 1];
  return schedule[diff];
};

export const getDayIndex = (schedule, targetDate) => {
  let diff = differenceInDays(startOfDay(targetDate), startOfDay(schedule[0].date));
  if (diff < 0) return 0;
  if (diff >= schedule.length) return schedule.length - 1;
  return diff + 1;
};
