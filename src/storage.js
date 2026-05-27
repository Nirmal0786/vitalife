// ── VitaLife localStorage persistence layer ──────────────────────────────────
// All app data lives here. Call load() on mount, save() on every change.

const KEY = 'vitalife_v1'

const DEFAULT_STATE = {
  profile: null,
  pts: 0,
  streak: 0,
  lastActiveDate: null,
  badges: [],
  weeklyData: {
    Mon: null, Tue: null, Wed: null, Thu: null, Fri: null, Sat: null, Sun: null
  },
  today: {
    date: null,
    steps: 0,
    calories: 0,
    water: 0,
    sleep: 0,
    activeMinutes: 0,
    doneExercises: [],
    loggedMeals: [],
    waterGlasses: 0
  },
  posts: [],
  likedPosts: []
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return DEFAULT_STATE
    const saved = JSON.parse(raw)
    // Reset today's data if it's a new day
    const todayStr = new Date().toDateString()
    if (saved.today?.date !== todayStr) {
      // Archive yesterday to weekly data
      if (saved.today?.date) {
        const dayName = new Date(saved.today.date).toLocaleDateString('en-US', { weekday: 'short' })
        saved.weeklyData = { ...saved.weeklyData, [dayName]: { ...saved.today } }
      }
      saved.today = { ...DEFAULT_STATE.today, date: todayStr }
      // Update streak
      const yesterday = new Date()
      yesterday.setDate(yesterday.getDate() - 1)
      if (saved.lastActiveDate === yesterday.toDateString()) {
        saved.streak = (saved.streak || 0) + 1
      } else if (saved.lastActiveDate !== todayStr) {
        saved.streak = 0
      }
    }
    return { ...DEFAULT_STATE, ...saved }
  } catch {
    return DEFAULT_STATE
  }
}

export function saveState(state) {
  try {
    const toSave = {
      ...state,
      today: { ...state.today, date: new Date().toDateString() },
      lastActiveDate: new Date().toDateString()
    }
    localStorage.setItem(KEY, JSON.stringify(toSave))
  } catch (e) {
    console.warn('Storage full or unavailable', e)
  }
}

export function clearState() {
  localStorage.removeItem(KEY)
}
