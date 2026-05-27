// ── Static app data — meals, exercises, quiz, articles, badges ───────────────

export const MEALS = {
  'Weight Loss': {
    breakfast: [
      { name: 'Oats + berries + nuts', cal: 290, protein: 12, emoji: '🥣' },
      { name: '2 eggs + multigrain toast', cal: 310, protein: 20, emoji: '🍳' },
    ],
    lunch: [
      { name: 'Grilled chicken salad', cal: 370, protein: 36, emoji: '🥗' },
      { name: 'Dal + sabzi (light rice)', cal: 330, protein: 18, emoji: '🍲' },
    ],
    dinner: [
      { name: 'Baked fish + veggies', cal: 340, protein: 40, emoji: '🐟' },
      { name: 'Paneer bhurji + 1 roti', cal: 300, protein: 22, emoji: '🫓' },
    ],
    snacks: [
      { name: 'Apple + peanut butter', cal: 170, protein: 6, emoji: '🍎' },
      { name: 'Roasted makhana', cal: 95, protein: 4, emoji: '🍿' },
    ],
  },
  'Weight Gain': {
    breakfast: [
      { name: 'Banana shake + 3 eggs', cal: 530, protein: 30, emoji: '🥛' },
      { name: 'Peanut butter toast (2) + milk', cal: 480, protein: 20, emoji: '🍞' },
    ],
    lunch: [
      { name: 'Chicken rice bowl (2 cups)', cal: 680, protein: 48, emoji: '🍚' },
      { name: 'Rajma chawal + curd', cal: 580, protein: 26, emoji: '🍛' },
    ],
    dinner: [
      { name: 'Pasta + minced chicken', cal: 720, protein: 52, emoji: '🍝' },
      { name: 'Dal makhani + 3 rotis', cal: 620, protein: 30, emoji: '🫓' },
    ],
    snacks: [
      { name: 'Mixed nuts + raisins', cal: 290, protein: 8, emoji: '🥜' },
      { name: 'Protein shake + banana', cal: 330, protein: 30, emoji: '🍌' },
    ],
  },
  Maintain: {
    breakfast: [
      { name: 'Poha + green tea', cal: 310, protein: 10, emoji: '🍵' },
      { name: '2 eggs + multigrain toast', cal: 350, protein: 22, emoji: '🍳' },
    ],
    lunch: [
      { name: 'Mixed veg + 2 rotis + curd', cal: 450, protein: 18, emoji: '🥙' },
      { name: 'Chicken curry + rice', cal: 510, protein: 38, emoji: '🍗' },
    ],
    dinner: [
      { name: 'Soup + grilled paneer', cal: 375, protein: 24, emoji: '🥘' },
      { name: 'Khichdi + papad', cal: 395, protein: 16, emoji: '🫕' },
    ],
    snacks: [
      { name: 'Fruit bowl', cal: 150, protein: 2, emoji: '🍓' },
      { name: 'Buttermilk + handful nuts', cal: 175, protein: 8, emoji: '🥛' },
    ],
  },
}

export const EXERCISES = [
  { id: 1, name: 'Brisk walk', dur: '20 min', pts: 30, cal: 80, icon: '🚶', level: 'Easy' },
  { id: 2, name: 'Push-ups 3×15', dur: '10 min', pts: 40, cal: 55, icon: '💪', level: 'Medium' },
  { id: 3, name: 'Squats 3×20', dur: '12 min', pts: 40, cal: 65, icon: '🏋️', level: 'Medium' },
  { id: 4, name: 'Plank 3×1 min', dur: '8 min', pts: 35, cal: 30, icon: '🔥', level: 'Medium' },
  { id: 5, name: 'Yoga stretch', dur: '15 min', pts: 30, cal: 45, icon: '🧘', level: 'Easy' },
  { id: 6, name: 'Jump rope 10 min', dur: '10 min', pts: 50, cal: 110, icon: '⚡', level: 'Hard' },
]

export const QUIZ = [
  { q: 'How many glasses of water should an adult drink daily?', opts: ['2–3', '4–5', '7–8', '12+'], ans: 2, fact: 'Proper hydration boosts metabolism by up to 30%.' },
  { q: 'Which nutrient is the primary building block of muscle?', opts: ['Carbs', 'Fat', 'Protein', 'Fibre'], ans: 2, fact: 'Aim for 0.8–1.6g protein per kg bodyweight daily.' },
  { q: 'How many sleep hours do most adults need?', opts: ['4–5', '6–7', '7–9', '10+'], ans: 2, fact: 'Sleep deprivation raises hunger hormone ghrelin by 24%.' },
  { q: 'Which burns the most calories per minute?', opts: ['Walking', 'Cycling', 'Jump rope', 'Yoga'], ans: 2, fact: 'Jump rope burns 10–16 calories/min — as much as running.' },
  { q: 'Healthy resting heart rate for an adult?', opts: ['40–50 bpm', '60–100 bpm', '100–120 bpm', '120–140 bpm'], ans: 1, fact: 'Athletes often have resting heart rates below 60 bpm.' },
]

export const ARTICLES = [
  { title: 'Why breakfast matters more than you think', emoji: '🌅', tag: 'Nutrition', body: 'Eating within 2 hours of waking kick-starts your metabolism. Breakfast eaters show 30% better concentration and healthier BMI. Combine protein + complex carbs for sustained energy all morning.' },
  { title: '5 stretches before bed for deeper sleep', emoji: '🌙', tag: 'Sleep', body: 'Child\'s pose, supine twist, legs-up-the-wall, seated forward fold, and butterfly stretch — just 5 minutes before bed can reduce cortisol and help you fall asleep significantly faster.' },
  { title: 'The 10,000 steps myth — what science says', emoji: '👟', tag: 'Activity', body: 'Research shows benefits peak around 7,500 steps. What matters more is breaking sitting periods every 30 minutes. Consistency beats chasing an arbitrary number every time.' },
  { title: 'Gut health 101: feed your microbiome', emoji: '🌿', tag: 'Gut', body: '95% of serotonin is made in your gut. Eat fermented foods (curd, idli, kimchi), prebiotic fibre (garlic, onion, banana) and reduce ultra-processed foods for better mood and digestion.' },
]

export const BADGES_DEF = [
  { id: 'first_log',   name: 'First step',    emoji: '👣', pts: 50,  desc: 'Logged first activity' },
  { id: 'hydro',       name: 'Hydro hero',    emoji: '💧', pts: 100, desc: 'Hit water goal' },
  { id: 'streak_3',   name: '3-day streak',  emoji: '🔥', pts: 120, desc: '3 days in a row' },
  { id: 'quiz_ace',   name: 'Quiz ace',      emoji: '🧠', pts: 150, desc: 'Answered all quiz Qs' },
  { id: 'photo_log',  name: 'Photographer',  emoji: '📸', pts: 75,  desc: 'Uploaded a food photo' },
  { id: 'community',  name: 'Community star',emoji: '🌟', pts: 100, desc: 'Shared a post' },
  { id: 'perfect_day',name: 'Perfect day',   emoji: '🏆', pts: 200, desc: 'All tasks complete' },
  { id: 'early_bird', name: 'Early bird',    emoji: '🐦', pts: 60,  desc: 'Logged before 9am' },
  { id: 'week_done',  name: 'Week warrior',  emoji: '📅', pts: 150, desc: '7 days logged' },
]

// Calculate calorie goal from profile
export const calcCalGoal = (profile) => {
  if (!profile?.weight || !profile?.height || !profile?.age) return 2000
  const w = parseFloat(profile.weight), h = parseFloat(profile.height), a = parseFloat(profile.age)
  const bmr = profile.gender === 'Female'
    ? 447 + 9.2 * w + 3.1 * h - 4.3 * a
    : 88 + 13.4 * w + 4.8 * h - 5.7 * a
  const mult = { Sedentary: 1.2, Moderate: 1.4, Active: 1.6 }[profile.activity] || 1.4
  const tdee = Math.round(bmr * mult)
  return profile.goal === 'Weight Loss' ? tdee - 500 : profile.goal === 'Weight Gain' ? tdee + 500 : tdee
}
