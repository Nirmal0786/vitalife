import { useState, useEffect, useCallback } from "react";

const C = {
  bg: "#FAFAF8", card: "#FFFFFF", border: "#ECECEA",
  p: "#5B4FCF", p2: "#7C3AED", pLight: "#EDE9FD", pMid: "#C4B8F8",
  green: "#16A34A", greenL: "#DCFCE7",
  orange: "#EA580C", orangeL: "#FFF0E6",
  blue: "#2563EB", blueL: "#EFF6FF",
  red: "#DC2626", redL: "#FEF2F2",
  teal: "#0D9488", tealL: "#F0FDFA",
  yellow: "#CA8A04", yellowL: "#FEFCE8",
  text: "#1C1C1A", muted: "#6B6B68", light: "#F5F4F2",
};

// ── tiny primitives ──────────────────────────────────────────────────────────
const Ring = ({ v, m, color, size = 72, sw = 7, children }) => {
  const r = (size - sw * 2) / 2, circ = 2 * Math.PI * r;
  const off = circ * (1 - Math.min(v / m, 1));
  return (
    <svg width={size} height={size} style={{ display: "block" }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={C.border} strokeWidth={sw} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={sw}
        strokeDasharray={circ} strokeDashoffset={off} strokeLinecap="round"
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        style={{ transition: "stroke-dashoffset 1.1s cubic-bezier(.4,0,.2,1)" }} />
      <foreignObject x={0} y={0} width={size} height={size}>
        <div style={{ width: size, height: size, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
          {children}
        </div>
      </foreignObject>
    </svg>
  );
};

const Bar = ({ v, m, color = C.p, h = 6 }) => (
  <div style={{ height: h, background: C.border, borderRadius: 99, overflow: "hidden" }}>
    <div style={{ height: "100%", width: `${Math.min((v / m) * 100, 100)}%`, background: color, borderRadius: 99, transition: "width 1.1s cubic-bezier(.4,0,.2,1)" }} />
  </div>
);

const Tag = ({ c = C.p, bg, children }) => (
  <span style={{ fontSize: 11, fontWeight: 600, padding: "3px 9px", borderRadius: 20, background: bg || c + "18", color: c, letterSpacing: ".03em", whiteSpace: "nowrap" }}>{children}</span>
);

const Toast = ({ msg, emoji }) => (
  <div style={{ position: "fixed", top: 18, left: "50%", transform: "translateX(-50%)", background: C.p, color: "#fff", padding: "11px 22px", borderRadius: 50, fontSize: 13, fontWeight: 600, zIndex: 9999, whiteSpace: "nowrap", boxShadow: "0 4px 20px rgba(91,79,207,.35)", pointerEvents: "none" }}>
    {emoji} {msg}
  </div>
);

// mini bar chart
const MiniBar = ({ data, labels, color, maxVal }) => {
  const m = maxVal || Math.max(...data, 1);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 5, height: 72 }}>
      {data.map((v, i) => (
        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
          <div style={{ width: "100%", height: `${Math.max((v / m) * 56, v ? 3 : 0)}px`, minHeight: v ? 3 : 0, background: v ? color : C.border, borderRadius: "3px 3px 0 0", transition: "height .9s ease", opacity: i === 4 ? 1 : .5 }} />
          <span style={{ fontSize: 9, color: C.muted }}>{labels[i]}</span>
        </div>
      ))}
    </div>
  );
};

// sparkline
const Spark = ({ pts, color, h = 32 }) => {
  if (!pts || pts.length < 2) return null;
  const w = 160, mn = Math.min(...pts), mx = Math.max(...pts) + 1;
  const coords = pts.map((v, i) => `${(i / (pts.length - 1)) * w},${h - ((v - mn) / (mx - mn)) * h}`).join(" ");
  const area = [...pts.map((v, i) => `${(i / (pts.length - 1)) * w},${h - ((v - mn) / (mx - mn)) * h}`), `${w},${h}`, `0,${h}`].join(" ");
  return (
    <svg width="100%" viewBox={`0 0 ${w} ${h}`} style={{ height: h }} preserveAspectRatio="none">
      <defs><linearGradient id={`sg_${color.replace(/[^a-z0-9]/gi,"")}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={color} stopOpacity=".25" />
        <stop offset="100%" stopColor={color} stopOpacity="0" />
      </linearGradient></defs>
      <polygon points={area} fill={`url(#sg_${color.replace(/[^a-z0-9]/gi,"")})`} />
      <polyline points={coords} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ── data ─────────────────────────────────────────────────────────────────────
const EXERCISES = [
  { id: 1, name: "Brisk walk", dur: "20 min", pts: 30, cal: 80, icon: "🚶", easy: true },
  { id: 2, name: "Push-ups 3×15", dur: "10 min", pts: 40, cal: 55, icon: "💪", easy: false },
  { id: 3, name: "Squats 3×20", dur: "12 min", pts: 40, cal: 65, icon: "🏋️", easy: false },
  { id: 4, name: "Plank 3×1 min", dur: "8 min", pts: 35, cal: 30, icon: "🔥", easy: false },
  { id: 5, name: "Yoga stretch", dur: "15 min", pts: 30, cal: 45, icon: "🧘", easy: true },
  { id: 6, name: "Jump rope", dur: "10 min", pts: 50, cal: 110, icon: "⚡", easy: false },
];

const MEALS = {
  "Weight Loss": {
    breakfast: [{ name: "Oats + berries + nuts", cal: 290, p: 12, emoji: "🥣" }, { name: "2 eggs + multigrain toast", cal: 310, p: 20, emoji: "🍳" }],
    lunch: [{ name: "Grilled chicken salad", cal: 370, p: 36, emoji: "🥗" }, { name: "Dal + sabzi (light rice)", cal: 330, p: 18, emoji: "🍲" }],
    dinner: [{ name: "Baked fish + veggies", cal: 340, p: 40, emoji: "🐟" }, { name: "Paneer bhurji + 1 roti", cal: 300, p: 22, emoji: "🫓" }],
    snacks: [{ name: "Apple + peanut butter", cal: 170, p: 6, emoji: "🍎" }, { name: "Roasted makhana", cal: 95, p: 4, emoji: "🍿" }],
  },
  "Weight Gain": {
    breakfast: [{ name: "Banana shake + 3 eggs", cal: 530, p: 30, emoji: "🥛" }, { name: "PB toast (2) + milk", cal: 480, p: 20, emoji: "🍞" }],
    lunch: [{ name: "Chicken rice bowl (2 cups)", cal: 680, p: 48, emoji: "🍚" }, { name: "Rajma chawal + curd", cal: 580, p: 26, emoji: "🍛" }],
    dinner: [{ name: "Pasta + minced chicken", cal: 720, p: 52, emoji: "🍝" }, { name: "Dal makhani + 3 rotis", cal: 620, p: 30, emoji: "🫓" }],
    snacks: [{ name: "Mixed nuts + raisins", cal: 290, p: 8, emoji: "🥜" }, { name: "Protein shake + banana", cal: 330, p: 30, emoji: "🍌" }],
  },
  "Maintain": {
    breakfast: [{ name: "Poha + green tea", cal: 310, p: 10, emoji: "🍵" }, { name: "2 eggs + multigrain toast", cal: 350, p: 22, emoji: "🍳" }],
    lunch: [{ name: "Mixed veg + 2 rotis + curd", cal: 450, p: 18, emoji: "🥙" }, { name: "Chicken curry + rice", cal: 510, p: 38, emoji: "🍗" }],
    dinner: [{ name: "Soup + grilled paneer", cal: 375, p: 24, emoji: "🥘" }, { name: "Khichdi + papad", cal: 395, p: 16, emoji: "🫕" }],
    snacks: [{ name: "Fruit bowl", cal: 150, p: 2, emoji: "🍓" }, { name: "Buttermilk + handful nuts", cal: 175, p: 8, emoji: "🥛" }],
  },
};

const QUIZ = [
  { q: "How many glasses of water should an adult drink daily?", opts: ["2–3", "4–5", "7–8", "12+"], ans: 2, fact: "Proper hydration boosts metabolism by up to 30% and helps focus." },
  { q: "Which nutrient is the primary building block of muscle?", opts: ["Carbs", "Fat", "Protein", "Fibre"], ans: 2, fact: "Aim for 0.8–1.6g of protein per kg of bodyweight daily." },
  { q: "How many hours of sleep do most adults need?", opts: ["4–5", "6–7", "7–9", "10+"], ans: 2, fact: "Sleep deprivation increases hunger hormones (ghrelin) by up to 24%!" },
  { q: "Which burns the most calories per minute?", opts: ["Walking", "Cycling", "Jump rope", "Yoga"], ans: 2, fact: "Jump rope burns ~10–16 calories per minute — as much as running." },
  { q: "What is a healthy resting heart rate for an adult?", opts: ["40–50", "60–100", "100–120", "120–140"], ans: 1, fact: "Athletes often have resting heart rates below 60 bpm." },
];

const ARTICLES = [
  { title: "Why breakfast matters more than you think", emoji: "🌅", tag: "Nutrition", color: C.orange, tagBg: C.orangeL, body: "Eating within 2 hours of waking kick-starts your metabolism. Breakfast eaters show 30% better concentration and healthier BMI on average. Combine protein + complex carbs for sustained energy." },
  { title: "5 stretches before bed for deeper sleep", emoji: "🌙", tag: "Sleep", color: C.blue, tagBg: C.blueL, body: "Child's pose, supine twist, legs-up-the-wall, seated forward fold, and butterfly stretch — just 5 minutes before bed can reduce cortisol and help you fall asleep faster." },
  { title: "The 10,000 steps myth — what science says", emoji: "👟", tag: "Activity", color: C.green, tagBg: C.greenL, body: "Research shows benefits peak around 7,500 steps. What matters more is breaking sitting periods every 30 minutes. Consistency beats chasing an arbitrary number." },
  { title: "Gut health 101: feed your microbiome", emoji: "🌿", tag: "Gut health", color: C.teal, tagBg: C.tealL, body: "95% of your serotonin is made in your gut. Eat fermented foods (curd, idli, kimchi), prebiotic fibre (garlic, onion, banana) and reduce ultra-processed foods." },
];

const BADGES = [
  { id: "first_log", name: "First step", emoji: "👣", pts: 50, desc: "Logged first activity" },
  { id: "hydro", name: "Hydro hero", emoji: "💧", pts: 100, desc: "Hit water goal" },
  { id: "streak_3", name: "3-day streak", emoji: "🔥", pts: 120, desc: "3 days in a row" },
  { id: "quiz_ace", name: "Quiz ace", emoji: "🧠", pts: 150, desc: "5 quiz answers" },
  { id: "photo_log", name: "Photographer", emoji: "📸", pts: 75, desc: "Uploaded a photo" },
  { id: "community", name: "Community star", emoji: "🌟", pts: 100, desc: "Shared a post" },
  { id: "perfect_day", name: "Perfect day", emoji: "🏆", pts: 200, desc: "All tasks done" },
  { id: "early_bird", name: "Early bird", emoji: "🐦", pts: 60, desc: "Logged before 9am" },
  { id: "consistent", name: "Consistent", emoji: "📅", pts: 150, desc: "7 days logged" },
];

// ── onboarding ────────────────────────────────────────────────────────────────
function Onboard({ onDone }) {
  const [step, setStep] = useState(0);
  const [f, setF] = useState({ name: "", age: "", weight: "", height: "", gender: "Male", goal: "Maintain", activity: "Moderate" });
  const bmi = f.weight && f.height ? +(f.weight / (f.height / 100) ** 2).toFixed(1) : null;
  const bmiLabel = bmi ? (bmi < 18.5 ? "Underweight" : bmi < 25 ? "Normal ✅" : bmi < 30 ? "Overweight" : "Obese") : "";
  const inp = (key, rest) => ({
    value: f[key], onChange: e => setF(p => ({ ...p, [key]: e.target.value }),),
    style: { width: "100%", padding: "13px 15px", borderRadius: 12, border: `1.5px solid ${C.border}`, fontSize: 15, fontFamily: "inherit", color: C.text, boxSizing: "border-box", outline: "none", background: "#fff", marginBottom: 14 },
    ...rest,
  });
  const btnStyle = (active) => ({ flex: 1, padding: "12px 8px", borderRadius: 12, border: `1.5px solid ${active ? C.p : C.border}`, background: active ? C.pLight : "#fff", color: active ? C.p : C.muted, fontWeight: 600, fontSize: 13, cursor: "pointer", fontFamily: "inherit" });
  const canNext = [!!f.name, !!f.age, !!f.weight && !!f.height, true][step];

  return (
    <div style={{ minHeight: "100vh", background: `linear-gradient(160deg, #F3F0FF 0%, #FFFBF5 60%, #F0FDF9 100%)`, display: "flex", alignItems: "center", justifyContent: "center", padding: 20, fontFamily: "'DM Sans', sans-serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      <div style={{ width: "100%", maxWidth: 400 }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ fontSize: 44, marginBottom: 6 }}>🌱</div>
          <div style={{ height: 5, background: C.border, borderRadius: 99, overflow: "hidden", margin: "0 0 20px" }}>
            <div style={{ height: "100%", width: `${((step + 1) / 4) * 100}%`, background: C.p, borderRadius: 99, transition: "width .45s ease" }} />
          </div>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: C.text, margin: "0 0 4px" }}>
            {["Welcome to VitaLife 👋", "About you", "Body stats", "Your goal"][step]}
          </h2>
          <p style={{ color: C.muted, fontSize: 14, margin: 0 }}>
            {["We'll make this personal for you", "Just a couple of quick questions", "To personalise your daily targets", "What are you aiming for?"][step]}
          </p>
        </div>

        <div style={{ background: "#fff", borderRadius: 20, border: `1.5px solid ${C.border}`, padding: 24 }}>
          {step === 0 && <>
            <label style={{ fontSize: 12, fontWeight: 600, color: C.muted, display: "block", marginBottom: 8, textTransform: "uppercase", letterSpacing: ".06em" }}>Your name</label>
            <input placeholder="e.g. Arjun" {...inp("name")} />
          </>}

          {step === 1 && <>
            <label style={{ fontSize: 12, fontWeight: 600, color: C.muted, display: "block", marginBottom: 8, textTransform: "uppercase", letterSpacing: ".06em" }}>Age</label>
            <input type="number" placeholder="25" {...inp("age")} />
            <label style={{ fontSize: 12, fontWeight: 600, color: C.muted, display: "block", marginBottom: 8, textTransform: "uppercase", letterSpacing: ".06em" }}>Gender</label>
            <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
              {["Male", "Female", "Other"].map(g => <button key={g} onClick={() => setF(p => ({ ...p, gender: g }))} style={btnStyle(f.gender === g)}>{g}</button>)}
            </div>
            <label style={{ fontSize: 12, fontWeight: 600, color: C.muted, display: "block", marginBottom: 8, textTransform: "uppercase", letterSpacing: ".06em" }}>Activity level</label>
            <div style={{ display: "flex", gap: 8 }}>
              {["Sedentary", "Moderate", "Active"].map(a => <button key={a} onClick={() => setF(p => ({ ...p, activity: a }))} style={btnStyle(f.activity === a)}>{a}</button>)}
            </div>
          </>}

          {step === 2 && <>
            <label style={{ fontSize: 12, fontWeight: 600, color: C.muted, display: "block", marginBottom: 8, textTransform: "uppercase", letterSpacing: ".06em" }}>Weight (kg)</label>
            <input type="number" placeholder="70" {...inp("weight")} />
            <label style={{ fontSize: 12, fontWeight: 600, color: C.muted, display: "block", marginBottom: 8, textTransform: "uppercase", letterSpacing: ".06em" }}>Height (cm)</label>
            <input type="number" placeholder="175" {...inp("height")} />
            {bmi && (
              <div style={{ padding: "11px 14px", background: bmi < 25 && bmi >= 18.5 ? C.greenL : C.orangeL, borderRadius: 10, fontSize: 13, fontWeight: 600, color: bmi < 25 && bmi >= 18.5 ? C.green : C.orange }}>
                BMI: {bmi} — {bmiLabel}
              </div>
            )}
          </>}

          {step === 3 && <>
            {[
              { id: "Weight Loss", icon: "🔥", desc: "Burn fat, feel lighter and energised" },
              { id: "Maintain", icon: "⚖️", desc: "Stay fit and keep your current weight" },
              { id: "Weight Gain", icon: "💪", desc: "Build muscle and gain healthy mass" },
            ].map(g => (
              <div key={g.id} onClick={() => setF(p => ({ ...p, goal: g.id }))}
                style={{ marginBottom: 12, padding: "15px 16px", borderRadius: 14, border: `1.5px solid ${f.goal === g.id ? C.p : C.border}`, background: f.goal === g.id ? C.pLight : "#fff", cursor: "pointer", transition: "all .18s" }}>
                <div style={{ fontWeight: 700, color: f.goal === g.id ? C.p : C.text, fontSize: 15 }}>{g.icon} {g.id}</div>
                <div style={{ fontSize: 12, color: C.muted, marginTop: 3 }}>{g.desc}</div>
              </div>
            ))}
          </>}

          <button onClick={() => { if (step < 3) setStep(s => s + 1); else onDone(f); }}
            disabled={!canNext}
            style={{ width: "100%", marginTop: step === 2 ? 14 : 8, padding: "15px", borderRadius: 13, background: canNext ? C.p : C.border, border: "none", color: canNext ? "#fff" : C.muted, fontWeight: 700, fontSize: 15, cursor: canNext ? "pointer" : "not-allowed", fontFamily: "inherit", transition: "background .2s" }}>
            {step < 3 ? "Continue →" : "Let's go! 🚀"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── main ─────────────────────────────────────────────────────────────────────
export default function VitaLife() {
  const [profile, setProfile] = useState(null);
  const [tab, setTab] = useState("home");
  const [pts, setPts] = useState(320);
  const [streak, setStreak] = useState(5);
  const [badges, setBadges] = useState(["first_log", "hydro"]);
  const [toast, setToast] = useState(null);
  const [doneEx, setDoneEx] = useState([]);
  const [loggedMeals, setLoggedMeals] = useState([]);
  const [water, setWater] = useState(5);
  const [steps, setSteps] = useState(7842);
  const [sleep, setSleep] = useState(7.2);
  const [calories, setCalories] = useState(1640);
  const [quizQ, setQuizQ] = useState(0);
  const [quizAns, setQuizAns] = useState(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);
  const [article, setArticle] = useState(null);
  const [posts, setPosts] = useState([
    { id: 1, user: "Priya S.", av: "PS", text: "Hit 10,000 steps for the 3rd day in a row! 🏃‍♀️ Feeling unstoppable.", likes: 18, time: "2h ago", emoji: "🏃‍♀️" },
    { id: 2, user: "Rahul M.", av: "RM", text: "Meal prepped for the whole week. Grilled chicken + roasted veggies every day 🥗", likes: 26, time: "5h ago", emoji: "🥗" },
  ]);
  const [liked, setLiked] = useState([]);
  const [showCompose, setShowCompose] = useState(false);
  const [newPost, setNewPost] = useState("");

  const notify = useCallback((msg, emoji = "⭐") => {
    setToast({ msg, emoji });
    setTimeout(() => setToast(null), 3200);
  }, []);
  const award = useCallback((p, label) => { setPts(x => x + p); notify(`+${p} pts — ${label}`); }, [notify]);
  const earnBadge = useCallback((id) => {
    setBadges(prev => { if (prev.includes(id)) return prev; const b = BADGES.find(x => x.id === id); if (b) notify(`🏅 Badge: ${b.name} ${b.emoji}`); return [...prev, id]; });
  }, [notify]);

  const stepsGoal = 10000, waterGoal = 8, sleepGoal = 8;
  const bmr = profile ? (profile.gender === "Male"
    ? 88 + 13.4 * +profile.weight + 4.8 * +profile.height - 5.7 * +profile.age
    : 447 + 9.2 * +profile.weight + 3.1 * +profile.height - 4.3 * +profile.age) : 1800;
  const mult = { Sedentary: 1.2, Moderate: 1.4, Active: 1.6 }[profile?.activity] || 1.4;
  const tdee = Math.round(bmr * mult);
  const calGoal = profile?.goal === "Weight Loss" ? tdee - 500 : profile?.goal === "Weight Gain" ? tdee + 500 : tdee;
  const pct = (v, m) => Math.min(100, Math.round((v / m) * 100));
  const allDone = doneEx.length >= 2 && water >= waterGoal && steps >= stepsGoal;
  const healthScore = Math.round(
    pct(steps, stepsGoal) * .25 + pct(calories, calGoal) * .2 + pct(water, waterGoal) * .2 + pct(sleep, sleepGoal) * .2 + (doneEx.length ? 15 : 0)
  );
  const weekSteps = [6200, 8100, 5400, 9200, steps, 0, 0];
  const weekCal = [1820, 2050, 1580, 2240, calories, 0, 0];
  const days = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

  if (!profile) return <Onboard onDone={p => setProfile(p)} />;
  const meals = MEALS[profile.goal] || MEALS["Maintain"];
  const name = profile.name || "Champion";

  const TABS = [
    { id: "home", icon: "🏠", label: "Home" },
    { id: "nutrition", icon: "🥗", label: "Food" },
    { id: "activity", icon: "⚡", label: "Move" },
    { id: "explore", icon: "🧠", label: "Learn" },
    { id: "feed", icon: "👥", label: "Feed" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: "'DM Sans', sans-serif", color: C.text, paddingBottom: 86 }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;0,9..40,800;1,9..40,400&display=swap" rel="stylesheet" />
      <style>{`
        @keyframes fadeUp { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
        @keyframes popIn { 0%,100% { transform:scale(1); } 50% { transform:scale(1.18); } }
        .fadein { animation: fadeUp .35s ease forwards; }
        .tabbtn:active { transform: scale(.94); }
        input[type=number]::-webkit-inner-spin-button { -webkit-appearance:none; }
      `}</style>

      {toast && <Toast {...toast} />}

      {/* Article modal */}
      {article && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.5)", zIndex: 300, display: "flex", alignItems: "flex-end" }} onClick={() => setArticle(null)}>
          <div onClick={e => e.stopPropagation()} style={{ background: "#fff", borderRadius: "22px 22px 0 0", padding: "26px 22px 44px", width: "100%", maxHeight: "78vh", overflowY: "auto", boxSizing: "border-box" }}>
            <div style={{ fontSize: 38, marginBottom: 10 }}>{article.emoji}</div>
            <Tag c={article.color} bg={article.tagBg}>{article.tag}</Tag>
            <h3 style={{ fontSize: 19, fontWeight: 700, margin: "12px 0 12px", lineHeight: 1.35 }}>{article.title}</h3>
            <p style={{ color: C.muted, fontSize: 15, lineHeight: 1.75, margin: 0 }}>{article.body}</p>
            <button onClick={() => { award(10, "Article read"); setArticle(null); }}
              style={{ marginTop: 22, width: "100%", padding: 14, borderRadius: 14, background: C.p, border: "none", color: "#fff", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>
              Done ✓ (+10 pts)
            </button>
          </div>
        </div>
      )}

      {/* ── HOME ─────────────────────────────────────────────────────────── */}
      {tab === "home" && (
        <div className="fadein">
          {/* Header gradient band */}
          <div style={{ background: `linear-gradient(135deg, ${C.p} 0%, #9333EA 100%)`, padding: "22px 18px 52px", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: -28, right: -28, width: 100, height: 100, borderRadius: "50%", background: "rgba(255,255,255,.1)" }} />
            <div style={{ position: "absolute", bottom: -16, left: 30, width: 70, height: 70, borderRadius: "50%", background: "rgba(255,255,255,.07)" }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <div style={{ color: "rgba(255,255,255,.75)", fontSize: 13, marginBottom: 3 }}>Good morning ☀️</div>
                <div style={{ color: "#fff", fontSize: 24, fontWeight: 800, lineHeight: 1 }}>{name}!</div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <div style={{ background: "rgba(255,255,255,.2)", borderRadius: 20, padding: "6px 12px", display: "flex", alignItems: "center", gap: 5 }}>
                  <span style={{ fontSize: 15 }}>🔥</span>
                  <span style={{ color: "#fff", fontWeight: 800, fontSize: 14 }}>{streak}</span>
                  <span style={{ color: "rgba(255,255,255,.7)", fontSize: 11 }}>days</span>
                </div>
                <div style={{ background: "rgba(255,255,255,.2)", borderRadius: 20, padding: "6px 12px", display: "flex", alignItems: "center", gap: 5 }}>
                  <span style={{ fontSize: 13 }}>⭐</span>
                  <span style={{ color: "#fff", fontWeight: 800, fontSize: 14 }}>{pts}</span>
                </div>
              </div>
            </div>
          </div>

          <div style={{ padding: "0 16px", marginTop: -36 }}>
            {/* Health score card */}
            <div style={{ background: "#fff", borderRadius: 18, border: `1.5px solid ${C.border}`, padding: "18px 18px", marginBottom: 14, display: "flex", gap: 18, alignItems: "center" }}>
              <Ring v={healthScore} m={100} color={healthScore > 70 ? C.green : healthScore > 45 ? C.orange : C.red} size={80} sw={8}>
                <div style={{ fontSize: 20, fontWeight: 800, color: C.text, lineHeight: 1 }}>{healthScore}</div>
                <div style={{ fontSize: 9, color: C.muted, letterSpacing: ".06em" }}>SCORE</div>
              </Ring>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 5 }}>
                  {healthScore > 70 ? "Crushing it! 🎉" : healthScore > 45 ? "Good progress 👍" : "Let's get going 💪"}
                </div>
                <div style={{ fontSize: 12, color: C.muted, marginBottom: 8 }}>Goal: {profile.goal} • {calGoal} kcal/day</div>
                <div style={{ display: "flex", gap: 6 }}>
                  <Tag c={C.green}>{profile.weight}kg</Tag>
                  <Tag c={C.p}>{pct(steps, stepsGoal)}% steps</Tag>
                  {allDone && <Tag c={C.orange}>Perfect day 🏆</Tag>}
                </div>
              </div>
            </div>

            {/* 4-stat grid */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
              {[
                { label: "Steps", val: steps.toLocaleString(), sub: `of ${stepsGoal.toLocaleString()}`, icon: "👟", c: C.p, v: steps, m: stepsGoal },
                { label: "Calories", val: calories, sub: `of ${calGoal} kcal`, icon: "🔥", c: C.orange, v: calories, m: calGoal },
                { label: "Water", val: `${water}/${waterGoal}`, sub: "glasses", icon: "💧", c: C.blue, v: water, m: waterGoal },
                { label: "Sleep", val: `${sleep}h`, sub: `of ${sleepGoal}h goal`, icon: "😴", c: C.p2, v: sleep, m: sleepGoal },
              ].map(s => (
                <div key={s.label} style={{ background: "#fff", borderRadius: 16, border: `1.5px solid ${C.border}`, padding: "14px 14px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                    <span style={{ fontSize: 18 }}>{s.icon}</span>
                    <span style={{ fontSize: 10, fontWeight: 600, color: C.muted }}>{pct(s.v, s.m)}%</span>
                  </div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: s.c, lineHeight: 1.1 }}>{s.val}</div>
                  <div style={{ fontSize: 11, color: C.muted, margin: "2px 0 8px" }}>{s.sub}</div>
                  <Bar v={s.v} m={s.m} color={s.c} h={5} />
                </div>
              ))}
            </div>

            {/* Weekly overview */}
            <div style={{ background: "#fff", borderRadius: 18, border: `1.5px solid ${C.border}`, padding: "16px 16px", marginBottom: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <div style={{ fontSize: 14, fontWeight: 700 }}>This week 📊</div>
                <Tag c={C.p}>{Math.round(weekSteps.filter(Boolean).reduce((a,b)=>a+b,0)/weekSteps.filter(Boolean).length).toLocaleString()} avg steps</Tag>
              </div>
              <MiniBar data={weekSteps} labels={days} color={C.p} />
              <div style={{ marginTop: 8 }}>
                <Spark pts={weekCal.filter(Boolean)} color={C.orange} h={28} />
                <div style={{ fontSize: 10, color: C.muted, marginTop: 3 }}>Calorie trend</div>
              </div>
            </div>

            {/* Water tracker */}
            <div style={{ background: "#fff", borderRadius: 18, border: `1.5px solid ${C.border}`, padding: "16px 16px", marginBottom: 14 }}>
              <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>Hydration 💧 <span style={{ fontWeight: 400, color: C.muted, fontSize: 13 }}>{water}/{waterGoal} glasses</span></div>
              <div style={{ display: "flex", gap: 7, marginBottom: 10 }}>
                {Array.from({ length: waterGoal }).map((_, i) => (
                  <div key={i} onClick={() => { const nw = i < water ? i : i + 1; setWater(nw); if (nw >= waterGoal) { award(30, "Hydration goal 💧"); earnBadge("hydro"); } }}
                    style={{ flex: 1, height: 40, borderRadius: "50% 50% 40% 40% / 50% 50% 60% 60%", background: i < water ? `linear-gradient(180deg, #60A5FA, #2563EB)` : C.border, cursor: "pointer", transition: "all .25s", transform: i < water ? "scale(1.04)" : "scale(1)" }} />
                ))}
              </div>
              <div style={{ fontSize: 12, color: C.muted }}>{Math.round(water * 250)}ml of {waterGoal * 250}ml</div>
            </div>

            {/* Today's checklist */}
            <div style={{ background: "#fff", borderRadius: 18, border: `1.5px solid ${C.border}`, padding: "16px 16px", marginBottom: 14 }}>
              <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>Today's tasks ✅</div>
              {[
                { label: "Drink 8 glasses of water", done: water >= waterGoal, pts: 30 },
                { label: "Reach 10,000 steps", done: steps >= stepsGoal, pts: 50 },
                { label: "Complete an exercise", done: doneEx.length > 0, pts: 40 },
                { label: "Log your meals", done: loggedMeals.length > 0, pts: 20 },
                { label: "Sleep 8 hours", done: sleep >= sleepGoal, pts: 30 },
                { label: "Read a health article", done: false, pts: 10 },
              ].map((t, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 11, marginBottom: 10, padding: "10px 12px", borderRadius: 11, background: t.done ? C.greenL : C.light }}>
                  <div style={{ width: 20, height: 20, borderRadius: "50%", background: t.done ? C.green : C.border, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    {t.done && <span style={{ color: "#fff", fontSize: 11, fontWeight: 700 }}>✓</span>}
                  </div>
                  <span style={{ flex: 1, fontSize: 13, color: t.done ? C.muted : C.text, textDecoration: t.done ? "line-through" : "none" }}>{t.label}</span>
                  <Tag c={t.done ? C.green : C.p}>+{t.pts}</Tag>
                </div>
              ))}
            </div>

            {/* Badges */}
            <div style={{ background: "#fff", borderRadius: 18, border: `1.5px solid ${C.border}`, padding: "16px 16px", marginBottom: 14 }}>
              <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 14 }}>Badges 🏅</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
                {BADGES.map(b => {
                  const earned = badges.includes(b.id);
                  return (
                    <div key={b.id} style={{ textAlign: "center", opacity: earned ? 1 : .28, filter: earned ? "none" : "grayscale(1)", padding: "8px 4px" }}>
                      <div style={{ fontSize: 28, marginBottom: 4 }}>{b.emoji}</div>
                      <div style={{ fontSize: 10, fontWeight: 700 }}>{b.name}</div>
                      {earned && <Tag c={C.green}>+{b.pts}pts</Tag>}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── NUTRITION ───────────────────────────────────────────────────── */}
      {tab === "nutrition" && (
        <div className="fadein" style={{ padding: "20px 16px" }}>
          <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 2 }}>Your meal plan 🥗</h2>
          <p style={{ color: C.muted, fontSize: 13, marginBottom: 16 }}>{profile.goal} • {profile.weight}kg • {calGoal} kcal/day target</p>

          {/* Calorie summary ring */}
          <div style={{ background: "#fff", borderRadius: 18, border: `1.5px solid ${C.border}`, padding: "18px", marginBottom: 14, display: "flex", gap: 18, alignItems: "center" }}>
            <Ring v={calories} m={calGoal} color={C.orange} size={78} sw={7}>
              <div style={{ fontSize: 16, fontWeight: 800, color: C.orange }}>{pct(calories, calGoal)}%</div>
            </Ring>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 10 }}>Calories today</div>
              {[["Consumed", calories, C.orange], ["Remaining", Math.max(0, calGoal - calories), C.green], ["Target", calGoal, C.p]].map(([l, v, c]) => (
                <div key={l} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
                  <span style={{ color: C.muted }}>{l}</span><span style={{ fontWeight: 700, color: c }}>{v}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Macros */}
          <div style={{ background: "#fff", borderRadius: 18, border: `1.5px solid ${C.border}`, padding: "16px", marginBottom: 14 }}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 14 }}>Macros</div>
            {[
              { label: "Protein", val: 68, goal: profile.goal === "Weight Gain" ? 160 : 100, c: "#EC4899", icon: "🥩" },
              { label: "Carbs", val: 210, goal: profile.goal === "Weight Loss" ? 150 : 280, c: C.yellow, icon: "🍚" },
              { label: "Fats", val: 48, goal: 65, c: C.teal, icon: "🥑" },
              { label: "Fibre", val: 18, goal: 30, c: C.green, icon: "🥦" },
            ].map(m => (
              <div key={m.label} style={{ marginBottom: 13 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                  <span style={{ fontSize: 13, fontWeight: 500 }}>{m.icon} {m.label}</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: m.c }}>{m.val}g / {m.goal}g</span>
                </div>
                <Bar v={m.val} m={m.goal} color={m.c} h={6} />
              </div>
            ))}
          </div>

          {/* Meal sections */}
          {[["🌅 Breakfast", "breakfast"], ["☀️ Lunch", "lunch"], ["🌙 Dinner", "dinner"], ["🍎 Snacks", "snacks"]].map(([title, key]) => (
            <div key={key} style={{ background: "#fff", borderRadius: 18, border: `1.5px solid ${C.border}`, padding: "16px", marginBottom: 12 }}>
              <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>{title}</div>
              {meals[key].map((meal, i) => {
                const logged = loggedMeals.includes(`${key}-${i}`);
                return (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 11, marginBottom: i < meals[key].length - 1 ? 10 : 0, padding: "10px 12px", background: logged ? C.greenL : C.light, borderRadius: 11 }}>
                    <span style={{ fontSize: 24 }}>{meal.emoji}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{meal.name}</div>
                      <div style={{ fontSize: 11, color: C.muted }}>{meal.cal} kcal · {meal.p}g protein</div>
                    </div>
                    {logged ? <Tag c={C.green}>Logged ✓</Tag> : (
                      <button onClick={() => { setCalories(c => c + meal.cal); setLoggedMeals(prev => [...prev, `${key}-${i}`]); award(5, "Meal logged"); earnBadge("first_log"); }}
                        style={{ padding: "7px 14px", borderRadius: 20, background: C.p, border: "none", color: "#fff", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>+ Log</button>
                    )}
                  </div>
                );
              })}
            </div>
          ))}

          {/* Photo upload CTA */}
          <div onClick={() => { award(75, "Food photo 📸"); earnBadge("photo_log"); }}
            style={{ background: "#fff", borderRadius: 18, border: `2px dashed ${C.border}`, padding: "22px", marginBottom: 14, textAlign: "center", cursor: "pointer" }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>📸</div>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>Log food with a photo</div>
            <div style={{ fontSize: 12, color: C.muted, marginBottom: 8 }}>Snap your meal for AI nutrition analysis</div>
            <Tag c={C.p}>+75 pts</Tag>
          </div>
        </div>
      )}

      {/* ── ACTIVITY ─────────────────────────────────────────────────────── */}
      {tab === "activity" && (
        <div className="fadein" style={{ padding: "20px 16px" }}>
          <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 2 }}>Move & earn ⚡</h2>
          <p style={{ color: C.muted, fontSize: 13, marginBottom: 16 }}>Complete exercises to earn points and badges</p>

          {/* Step counter */}
          <div style={{ background: "#fff", borderRadius: 18, border: `1.5px solid ${C.border}`, padding: "18px", marginBottom: 14 }}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 10 }}>Step counter 👟</div>
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 12 }}>
              <div>
                <div style={{ fontSize: 34, fontWeight: 900, color: C.p, lineHeight: 1 }}>{steps.toLocaleString()}</div>
                <div style={{ fontSize: 12, color: C.muted }}>{stepsGoal.toLocaleString()} goal</div>
              </div>
              <div style={{ flex: 1 }}>
                <Bar v={steps} m={stepsGoal} color={C.p} h={8} />
                <div style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>{pct(steps, stepsGoal)}% complete</div>
              </div>
              <Ring v={steps} m={stepsGoal} color={C.p} size={64} sw={6}>
                <div style={{ fontSize: 13, fontWeight: 800, color: C.p }}>{pct(steps, stepsGoal)}%</div>
              </Ring>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              {[500, 1000, 2500].map(n => (
                <button key={n} onClick={() => { const ns = steps + n; setSteps(ns); award(Math.round(n / 100), `+${n} steps`); if (ns >= stepsGoal) earnBadge("streak_3"); }}
                  style={{ flex: 1, padding: "10px 4px", borderRadius: 10, background: C.pLight, border: `1.5px solid ${C.pMid}`, color: C.p, fontWeight: 700, fontSize: 13, cursor: "pointer" }}>+{n}</button>
              ))}
            </div>
          </div>

          {/* Weekly chart */}
          <div style={{ background: "#fff", borderRadius: 18, border: `1.5px solid ${C.border}`, padding: "16px", marginBottom: 14 }}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>Weekly steps</div>
            <MiniBar data={weekSteps} labels={days} color={C.p} />
          </div>

          {/* Exercises */}
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 10 }}>Today's workout plan 🏋️</div>
          {EXERCISES.map(ex => {
            const done = doneEx.includes(ex.id);
            return (
              <div key={ex.id} style={{ background: "#fff", borderRadius: 16, border: `1.5px solid ${done ? C.green : C.border}`, padding: "15px", marginBottom: 10, display: "flex", gap: 13, alignItems: "center", opacity: done ? .65 : 1, transition: "all .2s" }}>
                <span style={{ fontSize: 30 }}>{ex.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 3 }}>{ex.name}</div>
                  <div style={{ fontSize: 12, color: C.muted, marginBottom: 4 }}>{ex.dur} • {ex.cal} kcal burned</div>
                  <div style={{ display: "flex", gap: 5 }}>
                    <Tag c={ex.easy ? C.green : C.orange}>{ex.easy ? "Easy" : "Medium"}</Tag>
                    <Tag c={C.p}>+{ex.pts}pts</Tag>
                  </div>
                </div>
                {done ? (
                  <div style={{ width: 40, height: 40, borderRadius: "50%", background: C.greenL, display: "flex", alignItems: "center", justifyContent: "center", color: C.green, fontSize: 18, fontWeight: 700 }}>✓</div>
                ) : (
                  <button onClick={() => { setDoneEx(p => [...p, ex.id]); award(ex.pts, `${ex.name} done!`); if (doneEx.length === 0) earnBadge("first_log"); }}
                    style={{ width: 40, height: 40, borderRadius: "50%", background: C.p, border: "none", color: "#fff", fontSize: 18, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>▶</button>
                )}
              </div>
            );
          })}

          <div onClick={() => { award(50, "Exercise photo 🤳"); }}
            style={{ background: "#fff", borderRadius: 18, border: `2px dashed ${C.border}`, padding: "20px", textAlign: "center", cursor: "pointer", marginTop: 4 }}>
            <div style={{ fontSize: 30, marginBottom: 6 }}>🤳</div>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>Upload workout photo</div>
            <div style={{ fontSize: 12, color: C.muted, marginBottom: 8 }}>Share your effort and earn points</div>
            <Tag c={C.orange}>+50 pts</Tag>
          </div>
        </div>
      )}

      {/* ── EXPLORE ──────────────────────────────────────────────────────── */}
      {tab === "explore" && (
        <div className="fadein" style={{ padding: "20px 16px" }}>
          <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 2 }}>Explore & learn 🧠</h2>
          <p style={{ color: C.muted, fontSize: 13, marginBottom: 16 }}>Quizzes, articles and health facts</p>

          {/* Quiz */}
          <div style={{ background: "#fff", borderRadius: 18, border: `1.5px solid ${C.border}`, padding: "18px", marginBottom: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <div><div style={{ fontWeight: 700, fontSize: 14 }}>Health quiz 🎯</div><div style={{ fontSize: 12, color: C.muted }}>+20 pts per right answer</div></div>
              <Tag c={C.p}>{quizScore}/{QUIZ.length}</Tag>
            </div>

            {quizDone ? (
              <div style={{ textAlign: "center", padding: "16px 0" }}>
                <div style={{ fontSize: 44, marginBottom: 8 }}>🎉</div>
                <div style={{ fontWeight: 700, fontSize: 17, marginBottom: 6 }}>Quiz complete!</div>
                <div style={{ color: C.muted, marginBottom: 16 }}>You scored {quizScore}/{QUIZ.length} — earned +{quizScore * 20} pts</div>
                <button onClick={() => { setQuizQ(0); setQuizAns(null); setQuizDone(false); setQuizScore(0); }}
                  style={{ padding: "12px 28px", borderRadius: 50, background: C.p, border: "none", color: "#fff", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>Play again 🔄</button>
              </div>
            ) : (
              <div>
                <Bar v={quizQ + 1} m={QUIZ.length} color={C.p} h={5} />
                <div style={{ fontSize: 11, color: C.muted, margin: "6px 0 14px" }}>Question {quizQ + 1} of {QUIZ.length}</div>
                <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 14, lineHeight: 1.4 }}>{QUIZ[quizQ].q}</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  {QUIZ[quizQ].opts.map((opt, i) => {
                    const correct = i === QUIZ[quizQ].ans, selected = i === quizAns;
                    let bg = "#fff", border = C.border, color = C.text;
                    if (quizAns !== null) {
                      if (correct) { bg = C.greenL; border = C.green; color = C.green; }
                      else if (selected) { bg = C.redL; border = C.red; color = C.red; }
                    }
                    return (
                      <button key={i} onClick={() => {
                        if (quizAns !== null) return;
                        setQuizAns(i);
                        if (i === QUIZ[quizQ].ans) { setQuizScore(s => s + 1); award(20, "Correct!"); }
                        setTimeout(() => {
                          if (quizQ < QUIZ.length - 1) { setQuizQ(q => q + 1); setQuizAns(null); }
                          else { setQuizDone(true); earnBadge("quiz_ace"); }
                        }, 1800);
                      }}
                        style={{ padding: "12px 10px", borderRadius: 11, border: `1.5px solid ${border}`, background: bg, color, fontWeight: 600, fontSize: 13, cursor: quizAns ? "default" : "pointer", transition: "all .2s", fontFamily: "inherit", textAlign: "left" }}>
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {quizAns !== null && (
                  <div style={{ marginTop: 12, padding: "10px 13px", background: C.pLight, borderRadius: 10, fontSize: 13, color: C.p }}>💡 {QUIZ[quizQ].fact}</div>
                )}
              </div>
            )}
          </div>

          {/* Fun facts */}
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 10 }}>Quick health facts 🤔</div>
          {[
            { fact: "Laughing 15 min burns ~40 calories and lowers stress hormones.", emoji: "😄" },
            { fact: "Your heart beats about 100,000 times every single day.", emoji: "❤️" },
            { fact: "Walking backwards burns ~30% more calories than walking forward.", emoji: "🚶" },
          ].map((f, i) => (
            <div key={i} style={{ background: "#fff", borderRadius: 14, border: `1.5px solid ${C.border}`, padding: "13px 15px", marginBottom: 10, display: "flex", gap: 12, alignItems: "center" }}>
              <span style={{ fontSize: 26 }}>{f.emoji}</span>
              <span style={{ fontSize: 13, lineHeight: 1.55, color: C.text }}>{f.fact}</span>
            </div>
          ))}

          {/* Articles */}
          <div style={{ fontWeight: 700, fontSize: 14, margin: "18px 0 10px" }}>Health articles 📖</div>
          {ARTICLES.map((a, i) => (
            <div key={i} onClick={() => setArticle(a)}
              style={{ background: "#fff", borderRadius: 16, border: `1.5px solid ${C.border}`, padding: "14px 15px", marginBottom: 11, cursor: "pointer", display: "flex", gap: 13, alignItems: "flex-start" }}>
              <span style={{ fontSize: 30 }}>{a.emoji}</span>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", gap: 6, marginBottom: 5 }}>
                  <Tag c={a.color} bg={a.tagBg}>{a.tag}</Tag>
                </div>
                <div style={{ fontWeight: 600, fontSize: 13, lineHeight: 1.4 }}>{a.title}</div>
              </div>
              <span style={{ color: C.muted, fontSize: 18, marginTop: 2 }}>›</span>
            </div>
          ))}
        </div>
      )}

      {/* ── FEED ─────────────────────────────────────────────────────────── */}
      {tab === "feed" && (
        <div className="fadein" style={{ padding: "20px 16px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div><h2 style={{ fontSize: 20, fontWeight: 800, margin: 0 }}>Community 👥</h2>
              <p style={{ color: C.muted, fontSize: 13, margin: "3px 0 0" }}>Your feed · inspire others</p></div>
            <button onClick={() => setShowCompose(p => !p)}
              style={{ padding: "9px 16px", borderRadius: 50, background: C.p, border: "none", color: "#fff", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>+ Share</button>
          </div>

          {/* Leaderboard */}
          <div style={{ background: "#fff", borderRadius: 18, border: `1.5px solid ${C.border}`, padding: "15px", marginBottom: 14 }}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 10 }}>🏆 This week's leaderboard</div>
            <div style={{ display: "flex", gap: 8 }}>
              {[{ name: "Anita K.", pts: 1240, rank: "🥇" }, { name: name, pts: pts, rank: "🥈" }, { name: "Rahul M.", pts: 680, rank: "🥉" }].map((u, i) => (
                <div key={i} style={{ flex: 1, textAlign: "center", padding: "10px 6px", background: i === 1 ? C.pLight : C.light, borderRadius: 12 }}>
                  <div style={{ fontSize: 20 }}>{u.rank}</div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: C.text, marginTop: 4 }}>{u.name}</div>
                  <div style={{ fontSize: 12, fontWeight: 800, color: C.p }}>{u.pts}pts</div>
                </div>
              ))}
            </div>
          </div>

          {/* Compose */}
          {showCompose && (
            <div style={{ background: "#fff", borderRadius: 18, border: `1.5px solid ${C.border}`, padding: "16px", marginBottom: 14 }}>
              <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 10 }}>Share your win 🌟</div>
              <textarea value={newPost} onChange={e => setNewPost(e.target.value)} placeholder="What did you achieve today?"
                rows={3} style={{ width: "100%", padding: "12px", borderRadius: 11, border: `1.5px solid ${C.border}`, fontSize: 14, resize: "none", fontFamily: "inherit", color: C.text, boxSizing: "border-box", outline: "none", background: C.light }} />
              <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                <button onClick={() => setShowCompose(false)} style={{ flex: 1, padding: "11px", borderRadius: 11, background: C.light, border: "none", color: C.muted, fontWeight: 600, cursor: "pointer" }}>Cancel</button>
                <button onClick={() => {
                  if (!newPost.trim()) return;
                  const initials = name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2) || "ME";
                  setPosts(prev => [{ id: Date.now(), user: name, av: initials, text: newPost, likes: 0, time: "Just now", emoji: "🌟" }, ...prev]);
                  setNewPost(""); setShowCompose(false); award(100, "Post shared"); earnBadge("community");
                }} style={{ flex: 2, padding: "11px", borderRadius: 11, background: C.p, border: "none", color: "#fff", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>Post (+100 pts) 🚀</button>
              </div>
            </div>
          )}

          {/* Posts */}
          {posts.map(post => (
            <div key={post.id} style={{ background: "#fff", borderRadius: 18, border: `1.5px solid ${C.border}`, padding: "16px", marginBottom: 12 }}>
              <div style={{ display: "flex", gap: 11, alignItems: "flex-start", marginBottom: 11 }}>
                <div style={{ width: 40, height: 40, borderRadius: "50%", background: C.pLight, display: "flex", alignItems: "center", justifyContent: "center", color: C.p, fontWeight: 700, fontSize: 13, flexShrink: 0 }}>{post.av}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{post.user}</div>
                  <div style={{ fontSize: 11, color: C.muted }}>{post.time}</div>
                </div>
                <span style={{ fontSize: 22 }}>{post.emoji}</span>
              </div>
              <p style={{ margin: "0 0 12px", fontSize: 14, lineHeight: 1.6 }}>{post.text}</p>
              <div style={{ display: "flex", gap: 10, borderTop: `1px solid ${C.border}`, paddingTop: 11 }}>
                <button onClick={() => {
                  if (liked.includes(post.id)) return;
                  setLiked(p => [...p, post.id]);
                  setPosts(prev => prev.map(p => p.id === post.id ? { ...p, likes: p.likes + 1 } : p));
                  award(5, "Post liked");
                }} style={{ display: "flex", alignItems: "center", gap: 5, padding: "6px 13px", borderRadius: 20, background: liked.includes(post.id) ? "#FFF0F5" : C.light, border: "none", color: liked.includes(post.id) ? C.red : C.muted, fontWeight: 600, fontSize: 13, cursor: "pointer" }}>
                  {liked.includes(post.id) ? "❤️" : "🤍"} {post.likes}
                </button>
                <button onClick={() => award(5, "Post shared")} style={{ display: "flex", alignItems: "center", gap: 5, padding: "6px 13px", borderRadius: 20, background: C.light, border: "none", color: C.muted, fontWeight: 600, fontSize: 13, cursor: "pointer" }}>↗ Share</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Bottom nav */}
      <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "rgba(255,255,255,.97)", borderTop: `1px solid ${C.border}`, display: "flex", padding: "8px 6px 20px", backdropFilter: "blur(8px)" }}>
        {TABS.map(t => (
          <button key={t.id} className="tabbtn" onClick={() => setTab(t.id)} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3, background: "none", border: "none", cursor: "pointer", padding: "4px 2px", outline: "none" }}>
            <div style={{ width: 38, height: 38, borderRadius: 12, background: tab === t.id ? C.pLight : "transparent", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 19, transition: "all .18s" }}>{t.icon}</div>
            <span style={{ fontSize: 10, fontWeight: 600, color: tab === t.id ? C.p : C.muted }}>{t.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
