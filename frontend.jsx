
const { useState, useEffect, useRef, useCallback } = React;

// ─── Lucide Icon wrapper ────────────────────────────────────────────────────
function LucideIcon({ name, size = 18, color, className = "", style = {} }) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current && window.lucide) {
      ref.current.innerHTML = "";
      const el = document.createElement("i");
      el.setAttribute("data-lucide", name);
      ref.current.appendChild(el);
      window.lucide.createIcons({ attrs: { width: size, height: size, stroke: color || "currentColor" }, nameAttr: "data-lucide" });
    }
  }, [name, size, color]);
  return React.createElement("span", { ref, className: `inline-flex items-center justify-center ${className}`, style });
}

// ─── Demo image path ────────────────────────────────────────────────────────
const DEMO_IMAGE_PATH = "./demo-bowl.png";

// ─── Palette tokens ────────────────────────────────────────────────────────────
const DARK = {
  bg:        "bg-[#08120e]",
  surface:   "bg-white/[0.04]",
  border:    "border-white/[0.08]",
  text:      "text-white",
  muted:     "text-white/40",
  accent:    "#34d399",
  accentBg:  "bg-emerald-400/10",
  accentTxt: "text-emerald-400",
};
const LIGHT = {
  bg:        "bg-[#f0fdf4]",
  surface:   "bg-white/70",
  border:    "border-black/[0.07]",
  text:      "text-gray-900",
  muted:     "text-gray-400",
  accent:    "#059669",
  accentBg:  "bg-emerald-600/10",
  accentTxt: "text-emerald-700",
};

// ─── Mock data (used when backend is offline) ──────────────────────────────────
const DEMO_FOODS = [
  { name: "Avocado",   cal: 234, category: "fruit",   conf: 97, icon: "🥑" },
  { name: "Spinach",   cal: 23,  category: "vegetable",conf: 94, icon: "🥬" },
  { name: "Salmon",    cal: 367, category: "protein",  conf: 91, icon: "🐟" },
  { name: "Quinoa",    cal: 222, category: "grain",    conf: 88, icon: "🌾" },
  { name: "Blueberry", cal: 84,  category: "fruit",   conf: 85, icon: "🫐" },
  { name: "Walnuts",   cal: 185, category: "nut",     conf: 80, icon: "🪨" },
];

const MOOD_RECIPES = {
  stressed: [
    { name: "Spinach & Walnut Calm Bowl",  time: "10 min", diff: "Easy", emoji: "🧘",
      reason: "Magnesium from spinach & walnuts actively lowers cortisol so you unwind faster.",
      uses: ["spinach","walnuts","olive oil","quinoa"], matched: ["Spinach","Walnuts"] },
    { name: "Dark Chocolate Banana Bites", time: "8 min",  diff: "Easy", emoji: "🍫",
      reason: "Flavonoids trigger endorphin release while potassium steadies your heartbeat.",
      uses: ["chocolate","banana","almonds","honey"], matched: ["Banana"] },
    { name: "Golden Milk Oatmeal",         time: "12 min", diff: "Easy", emoji: "🥣",
      reason: "Slow-release carbs + warm milk calm the nervous system and ease tension.",
      uses: ["oats","milk","honey"], matched: ["Oats"] },
  ],
  tired: [
    { name: "Iron-Boost Lentil Bowl",      time: "14 min", diff: "Easy", emoji: "🍲",
      reason: "Iron + B-vitamins from lentils fight fatigue right at the source.",
      uses: ["lentils","spinach","tomato","carrot"], matched: ["Spinach"] },
    { name: "Avocado Egg Power Toast",     time: "8 min",  diff: "Easy", emoji: "🥑",
      reason: "Healthy fats + complete protein deliver steady, crash-free energy.",
      uses: ["avocado","egg","bread","tomato"], matched: ["Avocado"] },
    { name: "Berry Banana Wake-Up Smoothie",time: "5 min", diff: "Easy", emoji: "🍓",
      reason: "Natural sugars + antioxidants kick-start your energy within minutes.",
      uses: ["banana","blueberry","yogurt","honey"], matched: ["Banana"] },
  ],
  energetic: [
    { name: "Salmon & Kale Power Salad",   time: "12 min", diff: "Easy", emoji: "⚡",
      reason: "Omega-3s + complete protein sustain peak physical performance.",
      uses: ["salmon","kale","quinoa","walnuts"], matched: ["Salmon","Quinoa"] },
    { name: "Tropical Protein Shake",      time: "5 min",  diff: "Easy", emoji: "🥤",
      reason: "Fast-absorbing natural sugars fuel muscles for high-intensity output.",
      uses: ["banana","mango","yogurt","milk"], matched: ["Banana"] },
    { name: "Chicken Avocado Power Wrap",  time: "10 min", diff: "Easy", emoji: "💪",
      reason: "Lean protein + healthy fats keep you performing at your best all day.",
      uses: ["chicken","avocado","tomato","spinach"], matched: ["Avocado","Spinach"] },
  ],
};

const MOOD_META = {
  stressed: { label: "Stressed", emoji: "🌊", color: "#60a5fa", glow: "rgba(96,165,250,0.25)",  ring: "border-blue-400"  },
  tired:    { label: "Tired",    emoji: "😴", color: "#a78bfa", glow: "rgba(167,139,250,0.25)", ring: "border-violet-400" },
  energetic:{ label: "Energetic",emoji: "⚡", color: "#fbbf24", glow: "rgba(251,191,36,0.25)",  ring: "border-amber-400"  },
};

// ─── Mood Aura Config ──────────────────────────────────────────────────────────────
const MOOD_AURA = {
  stressed: {
    orb1: { color: "#60a5fa", x: "-top-32 -left-20", size: "w-96 h-96", opacity: 0.10, duration: "8s", delay: "0s" },
    orb2: { color: "#93c5fd", x: "top-1/3 -right-28", size: "w-72 h-72", opacity: 0.07, duration: "10s", delay: "2s" },
    orb3: { color: "#3b82f6", x: "bottom-20 left-1/4", size: "w-56 h-56", opacity: 0.05, duration: "12s", delay: "4s" },
  },
  tired: {
    orb1: { color: "#a78bfa", x: "-top-28 -right-16", size: "w-96 h-96", opacity: 0.10, duration: "10s", delay: "0s" },
    orb2: { color: "#c4b5fd", x: "top-1/2 -left-24",  size: "w-80 h-80", opacity: 0.06, duration: "13s", delay: "3s" },
    orb3: { color: "#7c3aed", x: "bottom-10 right-1/4", size: "w-64 h-64", opacity: 0.04, duration: "15s", delay: "5s" },
  },
  energetic: {
    orb1: { color: "#fbbf24", x: "-top-24 left-1/4",  size: "w-80 h-80", opacity: 0.10, duration: "5s",  delay: "0s" },
    orb2: { color: "#f59e0b", x: "top-1/3 -right-20", size: "w-72 h-72", opacity: 0.08, duration: "6s",  delay: "1s" },
    orb3: { color: "#fcd34d", x: "bottom-24 -left-16", size: "w-64 h-64", opacity: 0.05, duration: "7s",  delay: "2s" },
  },
};

// ─── Utility ───────────────────────────────────────────────────────────────────
function cx(...args) { return args.filter(Boolean).join(" "); }

// ─── Glass Card ───────────────────────────────────────────────────────────────
function GlassCard({ children, className = "", dark, style = {}, onClick }) {
  const t = dark ? DARK : LIGHT;
  return (
    <div
      onClick={onClick}
      className={cx(
        "rounded-2xl border transition-all duration-300",
        t.surface, t.border,
        "backdrop-blur-xl",
        className
      )}
      style={{
        boxShadow: dark
          ? "0 4px 24px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.06)"
          : "0 4px 24px rgba(0,0,0,0.07), inset 0 1px 0 rgba(255,255,255,0.8)",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

// ─── Section Label ────────────────────────────────────────────────────────────
function SectionLabel({ children, dark }) {
  return (
    <p className={cx(
      "text-[10px] font-bold uppercase tracking-[0.2em] mb-3",
      dark ? "text-white/30" : "text-gray-400"
    )}>
      {children}
    </p>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// 1 · HEADER
// ═════════════════════════════════════════════════════════════════════════════
function Header({ dark, onToggleDark }) {
  const t = dark ? DARK : LIGHT;
  return (
    <header className={cx("sticky top-0 z-50 flex items-center justify-between py-5 px-6 backdrop-blur-2xl transition-colors duration-300", dark ? "bg-[#050d09]/60 border-b border-white/5" : "bg-[#f0fdf4]/70 border-b border-black/5")}>
      {/* Brand */}
      <div className="flex items-center gap-3">
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center text-lg font-black"
          style={{ background: "linear-gradient(135deg,#34d399,#059669)", boxShadow: "0 0 16px rgba(52,211,153,0.4)" }}
        >
          N
        </div>
        <div>
          <h1 className={cx("text-[15px] font-black tracking-tight leading-none", t.text)}>
            NutriLens <span style={{ color: t.accent }} className="italic">AI</span>
          </h1>
          <p className={cx("text-[10px] font-medium mt-0.5", dark ? "text-white/35" : "text-gray-400")}>
            Context-Aware Nutrition Coach
          </p>
        </div>
      </div>

      {/* Right row */}
      <div className="flex items-center gap-3">
        <div
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold tracking-wider uppercase"
          style={{
            background: "rgba(52,211,153,0.12)",
            border: "1px solid rgba(52,211,153,0.3)",
            color: "#34d399",
          }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse inline-block" />
          AI Ready
        </div>

        {/* Dark mode toggle */}
        <button
          id="dark-mode-toggle"
          onClick={onToggleDark}
          aria-label="Toggle dark mode"
          className={cx(
            "w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95",
            dark ? "bg-white/[0.08] text-amber-300 hover:bg-white/[0.12]" : "bg-black/[0.06] text-indigo-500 hover:bg-black/[0.10]"
          )}
          style={{ transition: "all 0.3s cubic-bezier(.4,0,.2,1)" }}
        >
          <LucideIcon name={dark ? "sun" : "moon"} size={16} />
        </button>
      </div>
    </header>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// 2 · IMAGE UPLOAD
// ═════════════════════════════════════════════════════════════════════════════
function UploadBox({ onFile, preview, fileName, dark }) {
  const ref = useRef();
  const [drag, setDrag] = useState(false);
  const t = dark ? DARK : LIGHT;

  const pick = useCallback((f) => {
    if (f && f.type.startsWith("image/")) onFile(f);
  }, [onFile]);

  return (
    <div>
      <SectionLabel dark={dark}>Food Image</SectionLabel>
      <GlassCard
        dark={dark}
        className="cursor-pointer group overflow-hidden"
        style={{
          border: drag
            ? "1.5px solid rgba(52,211,153,0.7)"
            : undefined,
          transition: "border 0.2s, box-shadow 0.2s",
        }}
      >
        <div
          className="relative flex flex-col items-center justify-center min-h-[180px] p-6 text-center"
          onDragOver={e => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={e => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files[0]); }}
          onClick={() => ref.current.click()}
        >
          <input ref={ref} type="file" accept="image/*" className="hidden" onChange={e => pick(e.target.files[0])} />

          {preview ? (
            <>
              <img
                src={preview}
                alt="Food preview"
                className="w-full max-h-44 object-cover rounded-xl"
                style={{ boxShadow: "0 4px 16px rgba(0,0,0,0.3)" }}
              />
              <div className={cx(
                "absolute inset-0 flex items-center justify-center rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity",
                "bg-black/40"
              )}>
                <span className="text-white text-xs font-semibold bg-black/40 px-3 py-1.5 rounded-full">
                  📷 Change Photo
                </span>
              </div>
            </>
          ) : (
            <>
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl mb-4 transition-transform duration-200 group-hover:scale-110"
                style={{ background: "rgba(52,211,153,0.12)", border: "1px solid rgba(52,211,153,0.25)" }}
              >
                🍽️
              </div>
              <p className={cx("font-semibold text-sm mb-1", t.text)}>
                {drag ? "Release to upload" : "Let's see what's on your plate"}
              </p>
              <p className={cx("text-[11px] font-medium max-w-[200px] leading-relaxed", t.muted)}>
                Drop a photo of your meal or ingredients, and we'll decode the nutrition for you.
              </p>
            </>
          )}
        </div>
      </GlassCard>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// 3 · MOOD SELECTOR
// ═════════════════════════════════════════════════════════════════════════════
function MoodSelector({ selected, onSelect, dark }) {
  const t = dark ? DARK : LIGHT;
  return (
    <div>
      <SectionLabel dark={dark}>Current Mood</SectionLabel>
      <div className="grid grid-cols-3 gap-2.5">
        {Object.entries(MOOD_META).map(([id, m]) => {
          const active = selected === id;
          return (
            <button
              key={id}
              id={`mood-${id}`}
              onClick={() => onSelect(id)}
              className={cx(
                "flex flex-col items-center gap-1.5 py-4 px-2 rounded-2xl border transition-all duration-200",
                "hover:scale-[1.04] active:scale-[0.97]",
                active
                  ? "border-transparent"
                  : dark ? "border-white/[0.07] bg-white/[0.03]" : "border-black/[0.06] bg-white/60"
              )}
              style={active ? {
                background: `rgba(${hexToRgb(m.color)}, 0.15)`,
                border: `1.5px solid ${m.color}`,
                boxShadow: `0 0 20px ${m.glow}`,
              } : {}}
            >
              <span className="text-2xl">{m.emoji}</span>
              <span
                className="text-[11px] font-semibold tracking-wide"
                style={{ color: active ? m.color : dark ? "rgba(255,255,255,0.45)" : "#6b7280" }}
              >
                {m.label}
              </span>
              {active && (
                <span
                  className="w-1 h-1 rounded-full"
                  style={{ background: m.color }}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// 4 · DETECTED FOOD ITEMS
// ═════════════════════════════════════════════════════════════════════════════
function FoodItems({ foods, dark }) {
  const t = dark ? DARK : LIGHT;
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <SectionLabel dark={dark}>Detected Ingredients</SectionLabel>
        <span
          className="text-[10px] font-bold px-2 py-0.5 rounded-full"
          style={{ background: "rgba(52,211,153,0.15)", color: "#34d399" }}
        >
          {foods.length} found
        </span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {foods.map((f, i) => (
          <FoodChip key={f.name} food={f} index={i} dark={dark} />
        ))}
      </div>
    </div>
  );
}

function FoodChip({ food, index, dark }) {
  const [show, setShow] = useState(false);
  const t = dark ? DARK : LIGHT;

  useEffect(() => {
    const timer = setTimeout(() => setShow(true), index * 70);
    return () => clearTimeout(timer);
  }, [index]);

  const confColor = food.conf >= 90 ? "#34d399" : food.conf >= 75 ? "#fbbf24" : "#f87171";

  return (
    <div
      className={cx(
        "flex items-center gap-2.5 p-3 rounded-xl border transition-all duration-300 hover:scale-[1.03]",
        dark ? "border-white/[0.07] bg-white/[0.04]" : "border-black/[0.06] bg-white/70"
      )}
      style={{
        opacity: show ? 1 : 0,
        transform: show ? "translateY(0)" : "translateY(8px)",
        transition: "opacity 0.35s ease, transform 0.35s ease",
      }}
    >
      <span className="text-xl flex-shrink-0">{food.icon}</span>
      <div className="flex-1 min-w-0">
        <p className={cx("text-xs font-semibold truncate", t.text)}>{food.name}</p>
        <p className={cx("text-[10px]", t.muted)}>{food.cal} kcal</p>
      </div>
      <span className="text-[10px] font-bold flex-shrink-0" style={{ color: confColor }}>
        {food.conf}%
      </span>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// 5 · RECIPE SUGGESTIONS  (ingredient-aware, mood-matched)
// ═════════════════════════════════════════════════════════════════════════════
function RecipeSuggestions({ recipes, mood, dark }) {
  const t = dark ? DARK : LIGHT;
  const list = (recipes && recipes.length) ? recipes : (MOOD_RECIPES[mood] || MOOD_RECIPES.energetic);
  const moodMeta = MOOD_META[mood] || MOOD_META.energetic;
  const [openIdx, setOpenIdx] = useState(null);

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <SectionLabel dark={dark}>AI Recipe Suggestions</SectionLabel>
        <span
          className="text-[10px] font-bold px-2.5 py-1 rounded-full"
          style={{ background: `rgba(${hexToRgb(moodMeta.color)}, 0.15)`, color: moodMeta.color }}
        >
          {moodMeta.emoji} {moodMeta.label} Mode
        </span>
      </div>

      <div className="flex flex-col gap-2.5">
        {list.map((r, i) => {
          const open = openIdx === i;
          const hasMatched = r.matched && r.matched.length > 0;
          return (
            <GlassCard
              key={r.name}
              dark={dark}
              className="overflow-hidden cursor-pointer hover:scale-[1.01] active:scale-[0.99] transition-transform duration-200"
              style={{
                animationDelay: `${i * 100}ms`,
                border: open ? `1.5px solid ${moodMeta.color}50` : undefined,
              }}
              onClick={() => setOpenIdx(open ? null : i)}
            >
              {/* Header row */}
              <div className="flex items-center gap-3 p-4">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                  style={{ background: `rgba(${hexToRgb(moodMeta.color)}, 0.12)` }}
                >
                  {r.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={cx("text-sm font-bold truncate", t.text)}>{r.name}</p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className={cx("text-[10px] font-medium", t.muted)}>⏱ {r.time}</span>
                    <span
                      className="text-[10px] font-bold px-1.5 py-0.5 rounded-md"
                      style={{
                        color: r.diff === "Easy" ? "#34d399" : "#fbbf24",
                        background: r.diff === "Easy" ? "rgba(52,211,153,0.1)" : "rgba(251,191,36,0.1)",
                      }}
                    >
                      {r.diff}
                    </span>
                    {hasMatched && (
                      <span
                        className="text-[10px] font-bold px-1.5 py-0.5 rounded-md"
                        style={{ color: "#34d399", background: "rgba(52,211,153,0.1)" }}
                      >
                        ✓ Uses your ingredients
                      </span>
                    )}
                  </div>
                </div>
                <span
                  className={cx(
                    "text-[10px] transition-transform duration-300 flex-shrink-0",
                    dark ? "text-white/25" : "text-gray-300"
                  )}
                  style={{ transform: open ? "rotate(180deg)" : "rotate(0deg)" }}
                >
                  ▼
                </span>
              </div>

              {/* Expanded detail */}
              <div
                className="overflow-hidden transition-all duration-300"
                style={{ maxHeight: open ? "200px" : "0px" }}
              >
                <div
                  className="px-4 pb-4 pt-3"
                  style={{ borderTop: `1px solid ${dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)"}` }}
                >
                  {/* Mood benefit */}
                  <p className={cx("text-xs leading-relaxed mb-3", dark ? "text-white/60" : "text-gray-600")}>
                    💡 {r.reason || r.note}
                  </p>

                  {/* Matched ingredient tags */}
                  {hasMatched && (
                    <div className="mb-2">
                      <p className={cx("text-[9px] font-bold uppercase tracking-widest mb-1.5", dark ? "text-white/25" : "text-gray-400")}>
                        Uses your ingredients
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {r.matched.map(m => (
                          <span
                            key={m}
                            className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                            style={{
                              background: `rgba(${hexToRgb(moodMeta.color)}, 0.15)`,
                              color: moodMeta.color,
                              border: `1px solid rgba(${hexToRgb(moodMeta.color)}, 0.25)`,
                            }}
                          >
                            ✓ {m}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Full ingredient list */}
                  {r.uses && r.uses.length > 0 && (
                    <div>
                      <p className={cx("text-[9px] font-bold uppercase tracking-widest mb-1.5", dark ? "text-white/25" : "text-gray-400")}>
                        All Ingredients
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {r.uses.map(u => {
                          const name = typeof u === 'string' ? u.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) : u;
                          const isMatched = r.matched && r.matched.includes(name);
                          return (
                            <span
                              key={u}
                              className="text-[10px] font-medium px-2 py-0.5 rounded-full"
                              style={{
                                background: isMatched
                                  ? `rgba(${hexToRgb(moodMeta.color)}, 0.12)`
                                  : dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)",
                                color: isMatched ? moodMeta.color : dark ? "rgba(255,255,255,0.4)" : "#6b7280",
                              }}
                            >
                              {name}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </GlassCard>
          );
        })}
      </div>

      {/* Friendly tip */}
      <div
        className={cx("mt-3 p-3 rounded-xl text-center text-[11px]", dark ? "bg-white/[0.03] text-white/30" : "bg-black/[0.03] text-gray-400")}
      >
        🌱 All recipes are under 15 minutes, simple to make, and chosen to boost your {moodMeta.label.toLowerCase()} mood!
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// 6 · VITALITY SCORE ⚡  (circular progress with motivational message)
// ═════════════════════════════════════════════════════════════════════════════
function VitalityScore({ score, message, breakdown, dark }) {
  const t = dark ? DARK : LIGHT;
  const r = 52;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  const color = score >= 70 ? "#34d399" : score >= 45 ? "#fbbf24" : "#f87171";
  const glowColor = score >= 70 ? "rgba(52,211,153,0.35)" : score >= 45 ? "rgba(251,191,36,0.3)" : "rgba(248,113,113,0.3)";

  // Fallback breakdown if API didn't provide one
  const bd = breakdown || {
    protein:   Math.round(score * 0.40),
    balance:   Math.round(score * 0.30),
    diversity: Math.round(score * 0.20),
    penalty:   Math.round((100 - score) * 0.10),
  };

  // Breakdown items for the mini-bars
  const bars = [
    { label: "Protein & Fiber", icon: "💪", val: bd.protein,   max: 40, barColor: "#34d399" },
    { label: "Balance",         icon: "⚖️", val: bd.balance,   max: 30, barColor: "#60a5fa" },
    { label: "Diversity",       icon: "🌈", val: bd.diversity,  max: 20, barColor: "#a78bfa" },
    { label: "Junk Penalty",    icon: "🍬", val: bd.penalty,    max: 10, barColor: "#f87171", inverted: true },
  ];

  const displayMsg = message || (score >= 55 ? "Great choice! 🌟" : "Could be better! 💪");

  return (
    <GlassCard dark={dark} className="flex flex-col items-center justify-center p-6 text-center">
      {/* Title */}
      <p className={cx("text-[11px] font-extrabold uppercase tracking-[0.18em] mb-5", dark ? "text-white/40" : "text-gray-500")}>
        Your Vitality Score ⚡
      </p>

      {/* Circular progress ring */}
      <div className="relative inline-flex items-center justify-center">
        {/* Animated glow behind the ring */}
        <div
          className="absolute rounded-full animate-pulse"
          style={{
            width: 120, height: 120,
            background: `radial-gradient(circle, ${glowColor}, transparent 70%)`,
            animationDuration: "2.5s",
          }}
        />
        <svg width="140" height="140" className="-rotate-90 relative z-10" style={{ filter: `drop-shadow(0 0 14px ${color}44)` }}>
          {/* Track */}
          <circle cx="70" cy="70" r={r} fill="none"
            stroke={dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"}
            strokeWidth="10" />
          {/* Progress */}
          <circle cx="70" cy="70" r={r} fill="none"
            stroke={color} strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={`${dash} ${circ}`}
            style={{ transition: "stroke-dasharray 1.6s cubic-bezier(.4,0,.2,1)" }} />
        </svg>
        {/* Center number */}
        <div className="absolute flex flex-col items-center z-20">
          <span className={cx("text-4xl font-black leading-none", t.text)}>{score}</span>
          <span className={cx("text-[10px] font-semibold mt-1", t.muted)}>/ 100</span>
        </div>
      </div>

      {/* Motivational message */}
      <div
        className="mt-5 px-4 py-2 rounded-xl text-[13px] font-semibold leading-snug max-w-[260px]"
        style={{
          background: `${color}15`,
          color: color,
          border: `1px solid ${color}30`,
        }}
      >
        {displayMsg}
      </div>

      {/* Breakdown grid */}
      <div className="w-full mt-5 grid grid-cols-2 gap-2">
        {bars.map(b => {
          const pct = b.inverted
            ? `${Math.max(0, 100 - (b.val / b.max) * 100)}%`   // inverted: less penalty = more fill
            : `${Math.min(100, (b.val / b.max) * 100)}%`;
          return (
            <div
              key={b.label}
              className={cx(
                "p-2.5 rounded-xl text-left",
                dark ? "bg-white/[0.04]" : "bg-black/[0.03]"
              )}
            >
              <div className="flex items-center gap-1 mb-1.5">
                <span className="text-[10px]">{b.icon}</span>
                <p className={cx("text-[9px] font-bold uppercase tracking-wide", t.muted)}>{b.label}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="flex-1 h-1.5 rounded-full overflow-hidden"
                  style={{ background: dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)" }}>
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: pct,
                      background: b.barColor,
                      transition: "width 1.4s cubic-bezier(.4,0,.2,1)",
                    }}
                  />
                </div>
                <span className={cx("text-[10px] font-bold min-w-[18px] text-right", t.text)}>{b.val}</span>
              </div>
            </div>
          );
        })}
      </div>
    </GlassCard>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// 7 · TIME SAVED CARD  (enhanced with yearly projection + motivational stats)
// ═════════════════════════════════════════════════════════════════════════════
function TimeSavedCard({ foods, dark }) {
  const t = dark ? DARK : LIGHT;
  const todayMin = Math.max(10, Math.round(foods.length * 2.5 + 5));
  const yearlyHrs = Math.round((todayMin * 365) / 60);
  const efficiency = Math.round(((todayMin * 60 - 15) / (todayMin * 60)) * 100);
  const [animate, setAnimate] = useState(false);
  useEffect(() => { const t = setTimeout(() => setAnimate(true), 300); return () => clearTimeout(t); }, []);

  return (
    <GlassCard
      dark={dark}
      className="p-5 overflow-hidden relative group"
      style={{
        background: dark
          ? "linear-gradient(135deg, rgba(52,211,153,0.08), rgba(6,182,212,0.04))"
          : "linear-gradient(135deg, rgba(16,185,129,0.08), rgba(6,182,212,0.04))",
        border: "1px solid rgba(52,211,153,0.2)",
      }}
    >
      {/* Decorative sparkle */}
      <div className="absolute top-3 right-3 opacity-40 group-hover:opacity-70 transition-opacity"
        style={{ animation: "sparkle 3s ease-in-out infinite" }}>
        <LucideIcon name="sparkles" size={14} color="#34d399" />
      </div>

      {/* Header */}
      <div className="flex items-center gap-2.5 mb-4">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{
            background: "linear-gradient(135deg, rgba(52,211,153,0.2), rgba(6,182,212,0.15))",
            boxShadow: "0 0 20px rgba(52,211,153,0.15)",
          }}
        >
          <LucideIcon name="timer" size={18} color="#34d399" />
        </div>
        <div>
          <p className={cx("text-[10px] font-bold uppercase tracking-[0.15em]", dark ? "text-white/35" : "text-gray-400")}>
            Time Saved
          </p>
          <p className={cx("text-[10px]", t.muted)}>vs manual tracking</p>
        </div>
      </div>

      {/* Main stat */}
      <div className="flex items-baseline gap-2 mb-1">
        <span className="text-emerald-400 text-3xl font-black leading-none"
          style={{ animation: animate ? "countUp 0.6s ease-out forwards" : "none" }}>
          {todayMin}
        </span>
        <span className={cx("text-sm font-medium", t.muted)}>min saved today</span>
      </div>

      {/* Yearly projection — the hero stat */}
      <div
        className="mt-3 px-3.5 py-2.5 rounded-xl flex items-center gap-3"
        style={{
          background: dark ? "rgba(52,211,153,0.08)" : "rgba(52,211,153,0.08)",
          border: "1px solid rgba(52,211,153,0.15)",
        }}
      >
        <LucideIcon name="trending-up" size={16} color="#34d399" />
        <div>
          <p className="text-emerald-400 text-sm font-bold">That's ~{yearlyHrs} hours per year</p>
          <p className={cx("text-[10px]", t.muted)}>Time you get back for what matters ✨</p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mt-4">
        <div className="flex justify-between mb-1.5">
          <span className={cx("text-[10px] font-medium", t.muted)}>Efficiency</span>
          <span className="text-[10px] font-bold text-emerald-400">{efficiency}%</span>
        </div>
        <div className="h-2 rounded-full w-full overflow-hidden"
          style={{ background: dark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.07)" }}>
          <div
            className="h-full rounded-full relative"
            style={{
              width: animate ? `${efficiency}%` : "0%",
              background: "linear-gradient(to right, #34d399, #06b6d4)",
              transition: "width 1.4s cubic-bezier(.4,0,.2,1)",
              boxShadow: "0 0 12px rgba(52,211,153,0.4)",
            }}
          />
        </div>
      </div>
    </GlassCard>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// ANALYZE BUTTON + LOADING
// ═════════════════════════════════════════════════════════════════════════════
function AnalyzeButton({ loading, onClick, dark }) {
  return (
    <button
      id="analyze-btn"
      onClick={onClick}
      disabled={loading}
      className="w-full py-4 rounded-2xl font-bold text-[15px] tracking-wide transition-all duration-400 hover:-translate-y-1 hover:scale-[1.02] active:scale-[0.97] disabled:opacity-70 disabled:cursor-wait relative overflow-hidden"
      style={{
        background: loading
          ? "rgba(52,211,153,0.15)"
          : "linear-gradient(135deg, #34d399, #059669)",
        color: loading ? "#34d399" : "#052e16",
        animation: loading ? "none" : "animatedGlow 3s infinite",
        boxShadow: loading
          ? "inset 0 0 0 1px rgba(52,211,153,0.4)"
          : "0 8px 24px rgba(52,211,153,0.35), 0 0 0 1px rgba(255,255,255,0.1)",
      }}
    >
      {loading && (
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[rgba(52,211,153,0.3)] to-transparent w-[200%] animate-[shimmer_1.5s_infinite]" />
      )}
      {loading ? (
        <span className="flex items-center justify-center gap-2 relative z-10">
          <LucideIcon name="sparkles" className="animate-pulse" size={18} />
          Decoding your meal...
        </span>
      ) : (
        "✦ Analyze with AI"
      )}
    </button>
  );
}

// ─── utils ────────────────────────────────────────────────────────────────────
function hexToRgb(hex = "#000000") {
  const r = parseInt(hex.slice(1,3),16);
  const g = parseInt(hex.slice(3,5),16);
  const b = parseInt(hex.slice(5,7),16);
  return `${r},${g},${b}`;
}

function categoryIcon(cat) {
  const map = {
    fruit:"🍎", vegetable:"🥬", grain:"🌾", protein:"🍗",
    dairy:"🥛", nut:"🥜", fat:"🫒", sweet:"🍫", beverage:"☕"
  };
  return map[cat] || "🍽️";
}

// ─── AI Nutrition Twin Card ───────────────────────────────────────────────────
function NutritionTwinCard({ twin, dark }) {
  if (!twin) return null;
  const t = dark ? DARK : LIGHT;
  
  return (
    <GlassCard 
      dark={dark} 
      className="p-5 relative overflow-hidden group animate-[fadeUp_0.8s_ease_forwards]"
      style={{ 
        border: dark ? "1px solid rgba(52,211,153,0.3)" : "1px solid rgba(52,211,153,0.2)",
        background: dark 
          ? "linear-gradient(135deg, rgba(52,211,153,0.1), rgba(16,185,129,0.05))" 
          : "linear-gradient(135deg, rgba(52,211,153,0.05), rgba(16,185,129,0.02))",
        animationDelay: "0.5s"
      }}
    >
      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
        <LucideIcon name="fingerprint" size={60} />
      </div>
      <div className="flex items-center gap-2 mb-3">
        <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center">
          <LucideIcon name="users" size={16} className="text-emerald-400" />
        </div>
        <div>
          <p className={cx("text-[10px] uppercase tracking-[0.2em] font-bold", dark ? "text-emerald-400" : "text-emerald-600")}>
            AI Nutrition Twin
          </p>
          <p className={cx("text-[11px]", t.muted)}>Mirroring your biological choices</p>
        </div>
      </div>
      
      <div className="space-y-3 relative z-10">
        <p className={cx("text-[14px] font-semibold leading-relaxed", t.text)}>
          "{twin.insight}"
        </p>
        
        <div className="flex items-center justify-between pt-2 border-t border-white/5">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className={cx("text-[10px] font-bold uppercase tracking-wider", t.muted)}>Sync Status</span>
          </div>
          <span className="text-[12px] font-black text-emerald-400">{twin.sync}%</span>
        </div>
        <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
          <div 
            className="h-full bg-emerald-400 transition-all duration-1000" 
            style={{ width: `${twin.sync}%` }}
          />
        </div>
      </div>
    </GlassCard>
  );
}

// ─── Sustainability Score ───────────────────────────────────────────────────
function SustainabilityScore({ sustainability, dark }) {
  if (!sustainability) return null;
  const t = dark ? DARK : LIGHT;
  return (
    <GlassCard dark={dark} className="p-5 hover-lift animate-[fadeUp_0.8s_ease_forwards]" style={{ border: dark ? "1px solid rgba(16,185,129,0.15)" : "1px solid rgba(16,185,129,0.12)", animationDelay: "0.6s" }}>
      <div className="flex items-center gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <LucideIcon name="leaf" size={14} color="#34d399" />
            <p className={cx("text-[10px] uppercase tracking-[0.18em] font-bold", dark ? "text-emerald-400/80" : "text-emerald-700")}>Sustainability</p>
          </div>
          <p className={cx("font-bold text-[15px] mb-1", t.text)}>{sustainability.label}</p>
          <p className={cx("text-[12px] leading-relaxed", t.muted)}>{sustainability.message}</p>
        </div>
        <div className="flex flex-col items-center justify-center pl-4 border-l" style={{ borderColor: dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)" }}>
          <span className={cx("text-[24px] font-black", sustainability.score >= 90 ? "text-emerald-400" : sustainability.score >= 75 ? "text-emerald-500" : sustainability.score >= 60 ? "text-amber-400" : "text-orange-400")}>
            {sustainability.score}
          </span>
          <span className={cx("text-[9px] font-bold uppercase tracking-wider", t.muted)}>Score</span>
        </div>
      </div>
    </GlassCard>
  );
}

// ─── Onboarding Screen ────────────────────────────────────────────────────────
function OnboardingScreen({ onStart, dark }) {
  const t = dark ? DARK : LIGHT;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 overflow-hidden">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-xl pointer-events-none" />
      <GlassCard 
        dark={dark} 
        className="max-w-md w-full p-8 text-center relative z-10 animate-[scaleIn_0.8s_cubic-bezier(0.16,1,0.3,1)_forwards]"
        style={{ boxShadow: "0 32px 64px -16px rgba(0,0,0,0.5)" }}
      >
        <div className="w-20 h-20 rounded-3xl mx-auto mb-6 flex items-center justify-center text-3xl font-black text-white"
             style={{ background: "linear-gradient(135deg, #34d399, #059669)", boxShadow: "0 0 40px rgba(52,211,153,0.3)" }}>
          N
        </div>
        <h1 className={cx("text-2xl font-black tracking-tight mb-3", t.text)}>
          Welcome to NutriLens <span className="italic text-emerald-400">AI</span>
        </h1>
        <p className={cx("text-sm leading-relaxed mb-8", t.muted)}>
          Your context-aware nutrition twin. We decode your plate, mirror your biology, and optimize your vitality in real-time.
        </p>
        <div className="space-y-3 mb-8">
          {[
            { icon: "eye", text: "AI Vision Food Analysis" },
            { icon: "zap", text: "Real-time Vitality Scoring" },
            { icon: "brain", text: "Predictive Wellness Forecasts" }
          ].map((item, i) => (
            <div key={item.text} className="flex items-center gap-3 animate-[slideRight_0.5s_ease_forwards]" style={{ animationDelay: `${0.3 + i * 0.1}s`, opacity: 0 }}>
              <div className="w-6 h-6 rounded-lg bg-emerald-400/10 flex items-center justify-center text-emerald-400">
                <LucideIcon name={item.icon} size={12} />
              </div>
              <span className={cx("text-xs font-semibold", t.text)}>{item.text}</span>
            </div>
          ))}
        </div>
        <button
          onClick={onStart}
          className="w-full py-4 rounded-2xl font-bold text-sm tracking-wide text-white transition-all hover:scale-[1.02] active:scale-[0.98]"
          style={{ background: "linear-gradient(135deg, #34d399, #059669)", boxShadow: "0 8px 24px rgba(52,211,153,0.3)" }}
        >
          Start Your Journey ✦
        </button>
      </GlassCard>
    </div>
  );
}

// ─── Loading Overlay ─────────────────────────────────────────────────────────
function LoadingOverlay({ dark }) {
  const t = dark ? DARK : LIGHT;
  return (
    <div className="fixed inset-0 z-[60] flex flex-col items-center justify-center p-6 pointer-events-none">
      <div className="absolute inset-0 bg-black/10 backdrop-blur-sm animate-[fadeIn_0.5s_ease_forwards]" />
      <div className="relative z-10 flex flex-col items-center">
        <div className="w-24 h-24 mb-6 relative">
          <div className="absolute inset-0 rounded-full border-2 border-emerald-400/20 animate-ping" />
          <div className="absolute inset-2 rounded-full border-2 border-emerald-400/40 animate-[spin_2s_linear_infinite]" />
          <div className="absolute inset-4 rounded-full bg-emerald-400/10 flex items-center justify-center">
            <LucideIcon name="sparkles" size={32} className="text-emerald-400 animate-pulse" />
          </div>
        </div>
        <p className={cx("text-lg font-black tracking-tight animate-pulse", t.text)}>Decoding Vitality...</p>
        <p className={cx("text-[11px] mt-2 uppercase tracking-[0.2em] font-bold", t.muted)}>Synchronizing AI Twin</p>
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// ROOT APP
// ═════════════════════════════════════════════════════════════════════════════
function NutriLensApp() {
  const [onboarded, setOnboarded] = useState(false);
  const [dark, setDark]       = useState(true);
  const [mode, setMode]       = useState("analyze"); // "analyze" | "fridge"
  const [file, setFile]       = useState(null);
  const [preview, setPreview] = useState(null);
  const [mood, setMood]       = useState("energetic");
  const [loading, setLoading] = useState(false);
  const [result, setResult]   = useState(null);
  const [error, setError]     = useState(null);
  const [fridgeResult, setFridgeResult] = useState(null);

  const t = dark ? DARK : LIGHT;

  const handleFile = useCallback((f) => {
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setResult(null);
    setFridgeResult(null);
    setError(null);
  }, []);

  const handleAnalyze = async () => {
    setLoading(true);
    setResult(null);
    setError(null);

    try {
      const form = new FormData();
      if (file) form.append("image", file);
      else { const b = new Blob(["demo"], {type:"image/png"}); form.append("image", b, "demo.png"); }
      form.append("mood", mood);
      form.append("energyLevel", "7");

      const res = await fetch("/api/analyze", { method:"POST", body:form });
      const data = await res.json();

      if (data.success) {
        setResult({
          foods: data.ingredients.map(i => ({
            name: i.name, cal: i.calories,
            category: i.category, conf: Math.round(i.confidence*100),
            icon: categoryIcon(i.category),
          })),
          score: data.vitality.score,
          vitalityMessage: data.vitality.message,
          vitalityBreakdown: data.vitality.breakdown,
          sassySuggestion: data.vitality.sassySuggestion,
          foodPersonality: data.foodPersonality,
          wellnessPrediction: data.wellnessPrediction,
          sustainability: data.sustainability,
          nutritionTwin: data.nutritionTwin,
          recipes: data.recipes,
        });
      } else throw new Error("API fail");
    } catch {
      setError("Our AI got a bit confused! Please check the server or try a clearer photo.");
    } finally {
      setLoading(false);
    }
  };

  const foods   = result?.foods || [];
  const score   = result?.score || 0;
  const vitalityMessage   = result?.vitalityMessage || null;
  const vitalityBreakdown = result?.vitalityBreakdown || null;
  const sassySuggestion = result?.sassySuggestion || null;
  const foodPersonality = result?.foodPersonality || null;
  const wellnessPrediction = result?.wellnessPrediction || null;
  const sustainability = result?.sustainability || null;
  const recipes = result?.recipes || null;
  const analyzed = !!result;
  const nutritionTwin = result?.nutritionTwin || null;

  // ── Fridge-to-Meal handler ──────────────────────────────────
  const handleFridgeScan = async () => {
    setLoading(true);
    setFridgeResult(null);
    setError(null);

    try {
      const form = new FormData();
      if (file) form.append("image", file);
      else { const b = new Blob(["demo"], {type:"image/png"}); form.append("image", b, "demo.png"); }

      const res = await fetch("/api/fridge-to-meal", { method:"POST", body:form });
      const data = await res.json();

      if (data.success) {
        setFridgeResult(data);
      } else throw new Error("API fail");
    } catch {
      setError("Couldn't scan your fridge. Make sure the server is running and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={cx("min-h-screen transition-colors duration-300", t.bg)}>
      
      {/* Onboarding */}
      {!onboarded && <OnboardingScreen onStart={() => setOnboarded(true)} dark={dark} />}

      {/* Loading Overlay */}
      {loading && <LoadingOverlay dark={dark} />}

      {/* Mood Aura */}
      {(() => {
        const aura = MOOD_AURA[mood] || MOOD_AURA.energetic;
        return (
          <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" style={{ transition: "opacity 0.8s ease" }}>
            {Object.values(aura).map((orb, i) => (
              <div
                key={`${mood}-orb-${i}`}
                className={cx("absolute rounded-full", orb.x, orb.size)}
                style={{
                  background: `radial-gradient(circle, ${orb.color}, transparent 70%)`,
                  opacity: dark ? orb.opacity : orb.opacity * 0.5,
                  animation: `orbFloat 15s infinite alternate`,
                  animationDelay: orb.delay,
                  transition: "background 1.2s ease, opacity 1.2s ease",
                }}
              />
            ))}
          </div>
        );
      })()}

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 pb-16">
        <Header dark={dark} onToggleDark={() => setDark(d => !d)} />

        {/* Mode Toggle */}
        <div className="flex justify-center mb-8 animate-[fadeUp_0.6s_ease_forwards]">
          <div className={cx("flex rounded-full p-1 gap-1", dark ? "bg-white/[0.06]" : "bg-black/[0.05]")} style={{ border: dark ? "1px solid rgba(255,255,255,0.06)" : "1px solid rgba(0,0,0,0.06)" }}>
            {[
              { id: "analyze", label: "✦ Analyze Meal" },
              { id: "fridge",  label: "🧲 Fridge-to-Meal" },
            ].map(m => (
              <button
                key={m.id}
                onClick={() => { setMode(m.id); setResult(null); setFridgeResult(null); setError(null); }}
                className={cx(
                  "px-6 py-2.5 rounded-full text-[12px] font-bold tracking-wide transition-all duration-300",
                  mode === m.id
                    ? dark ? "bg-emerald-500/20 text-emerald-400 shadow-lg" : "bg-emerald-600/15 text-emerald-700 shadow-md"
                    : dark ? "text-white/40 hover:text-white/60" : "text-gray-400 hover:text-gray-600"
                )}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* LEFT COLUMN */}
          <div className="lg:col-span-2 flex flex-col gap-6 animate-[slideRight_0.8s_cubic-bezier(0.16,1,0.3,1)_forwards]">
            <UploadBox onFile={handleFile} preview={preview} fileName={file?.name} dark={dark} />
            {mode === "analyze" && <MoodSelector selected={mood} onSelect={setMood} dark={dark} />}
            
            <div className="mt-2">
              {mode === "analyze" ? (
                <AnalyzeButton loading={loading} onClick={handleAnalyze} dark={dark} />
              ) : (
                <button
                  onClick={handleFridgeScan}
                  disabled={loading}
                  className="w-full py-4 rounded-2xl font-bold text-sm text-cyan-900 transition-all hover:scale-[1.02] active:scale-[0.98]"
                  style={{ background: "linear-gradient(135deg, #22d3ee, #0891b2)", boxShadow: "0 8px 24px rgba(6,182,212,0.3)" }}
                >
                  🧲 Find Recipes from My Fridge
                </button>
              )}
            </div>

            {analyzed && (
              <div className="grid grid-cols-3 gap-3 animate-[fadeUp_0.5s_ease_forwards]">
                {[
                  { icon:"🍽️", val: foods.length, lbl:"Foods" },
                  { icon:"💊", val: new Set(foods.map(f=>f.category)).size, lbl:"Groups" },
                  { icon:"⚡", val: Math.round(foods.reduce((s,f)=>s+f.cal,0)), lbl:"kcal" },
                ].map((s, i) => (
                  <GlassCard key={s.lbl} dark={dark} className="p-4 text-center animate-[scaleIn_0.4s_ease_forwards]" style={{ animationDelay: `${i * 0.1}s` }}>
                    <div className="text-xl mb-1">{s.icon}</div>
                    <div className={cx("text-lg font-black", t.text)}>{s.val}</div>
                    <div className={cx("text-[10px] uppercase font-bold", t.muted)}>{s.lbl}</div>
                  </GlassCard>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT COLUMN */}
          <div className="lg:col-span-3 flex flex-col gap-6">
            {mode === "analyze" && analyzed && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="animate-[fadeUp_0.6s_ease_forwards]">
                    <VitalityScore score={score} message={vitalityMessage} breakdown={vitalityBreakdown} dark={dark} />
                  </div>
                  <div className="flex flex-col gap-6">
                    <div className="animate-[fadeUp_0.7s_ease_forwards]">
                      <TimeSavedCard foods={foods} dark={dark} />
                    </div>
                    <div className="animate-[fadeUp_0.8s_ease_forwards]">
                      <NutritionTwinCard twin={nutritionTwin} dark={dark} />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6">
                  <SustainabilityScore sustainability={sustainability} dark={dark} />
                  
                  {foodPersonality && (
                    <GlassCard dark={dark} className="p-6 animate-[fadeUp_0.8s_ease_forwards]" style={{ animationDelay: "0.7s", background: "linear-gradient(135deg, rgba(139,92,246,0.05), transparent)" }}>
                      <div className="flex items-center gap-2 mb-3">
                        <LucideIcon name="dna" size={16} className="text-violet-400" />
                        <p className={cx("text-[10px] uppercase tracking-widest font-bold", t.muted)}>Biological Signature</p>
                      </div>
                      <p className={cx("text-base font-medium italic leading-relaxed", t.text)}>"{foodPersonality}"</p>
                    </GlassCard>
                  )}

                  {wellnessPrediction && (
                    <GlassCard dark={dark} className="p-6 animate-[fadeUp_0.8s_ease_forwards]" style={{ animationDelay: "0.8s" }}>
                      <div className="flex items-center gap-2 mb-6">
                        <LucideIcon name="activity" size={16} className="text-cyan-400" />
                        <p className={cx("text-[10px] uppercase tracking-widest font-bold", t.muted)}>Vitality Forecast</p>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {[
                          { icon: "zap",   label: "Energy", text: wellnessPrediction.energy, color: "#fbbf24" },
                          { icon: "target",label: "Focus",  text: wellnessPrediction.focus,  color: "#60a5fa" },
                          { icon: "heart", label: "Mood",   text: wellnessPrediction.mood,   color: "#f472b6" },
                        ].map(item => (
                          <div key={item.label} className="flex flex-col gap-2">
                            <div className="flex items-center gap-2">
                              <LucideIcon name={item.icon} size={14} color={item.color} />
                              <span className={cx("text-[10px] font-bold uppercase", t.muted)}>{item.label}</span>
                            </div>
                            <p className={cx("text-xs leading-relaxed", t.text)}>{item.text}</p>
                          </div>
                        ))}
                      </div>
                    </GlassCard>
                  )}
                </div>

                <div className="animate-[fadeUp_1s_ease_forwards]">
                  <RecipeSuggestions recipes={recipes} mood={mood} dark={dark} />
                </div>
              </div>
            )}

            {mode === "fridge" && fridgeResult && (
              <div className="space-y-6 animate-[fadeUp_0.6s_ease_forwards]">
                <GlassCard dark={dark} className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <LucideIcon name="fridge" size={16} className="text-cyan-400" />
                    <p className={cx("text-[10px] uppercase tracking-widest font-bold", t.muted)}>Inventory Scan</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {fridgeResult.fridgeIngredients.map(ing => (
                      <span key={ing.name} className={cx("px-3 py-1.5 rounded-full text-xs font-semibold", dark ? "bg-white/5 border border-white/10" : "bg-gray-100 border border-gray-200")}>
                        {ing.icon} {ing.name}
                      </span>
                    ))}
                  </div>
                </GlassCard>
                <div className="space-y-4">
                  {fridgeResult.recipes.map((r, i) => (
                    <GlassCard key={r.name} dark={dark} className="p-6 animate-[fadeUp_0.5s_ease_forwards]" style={{ animationDelay: `${i * 0.1}s` }}>
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex gap-4">
                          <span className="text-3xl">{r.emoji}</span>
                          <div>
                            <h3 className={cx("text-lg font-bold", t.text)}>{r.name}</h3>
                            <div className="flex gap-3 mt-1">
                              <span className={cx("text-[10px] uppercase font-bold", t.muted)}>⏱ {r.time}</span>
                              <span className={cx("text-[10px] uppercase font-bold", t.muted)}>⚖️ {r.diff}</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-2xl font-black text-emerald-400">{r.coverage}%</span>
                          <p className={cx("text-[9px] uppercase font-bold", t.muted)}>Match</p>
                        </div>
                      </div>
                      <p className={cx("text-sm leading-relaxed mb-4", t.muted)}>{r.reason}</p>
                      <div className="flex flex-wrap gap-2">
                        {r.matched.map(m => (
                          <span key={m} className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            ✓ {m}
                          </span>
                        ))}
                        {r.missing.map(m => (
                          <span key={m} className={cx("px-2 py-0.5 rounded-md text-[10px] font-bold opacity-40", t.muted)}>
                            ✗ {m}
                          </span>
                        ))}
                      </div>
                    </GlassCard>
                  ))}
                </div>
              </div>
            )}

            {!loading && !analyzed && !fridgeResult && mode === "analyze" && (
              <div className="h-[400px] flex flex-col items-center justify-center text-center p-8 animate-[fadeIn_1s_ease_forwards]">
                <div className="text-6xl mb-6 animate-[float_4s_ease-in-out_infinite]">🥗</div>
                <h2 className={cx("text-xl font-bold mb-2", t.text)}>Biological Sync Pending</h2>
                <p className={cx("text-sm max-w-xs", t.muted)}>Upload a meal photo to initialize your daily nutrition dashboard.</p>
              </div>
            )}
            
            {!loading && !analyzed && !fridgeResult && mode === "fridge" && (
              <div className="h-[400px] flex flex-col items-center justify-center text-center p-8 animate-[fadeIn_1s_ease_forwards]">
                <div className="text-6xl mb-6 animate-[float_4s_ease-in-out_infinite]">🧊</div>
                <h2 className={cx("text-xl font-bold mb-2", t.text)}>Inventory Scan Ready</h2>
                <p className={cx("text-sm max-w-xs", t.muted)}>Scan your fridge to see what your AI Coach can whip up in under 15 minutes.</p>
              </div>
            )}
          </div>
        </div>

        <footer className={cx("mt-20 text-center text-[10px] uppercase tracking-[0.3em] font-bold", dark ? "text-white/10" : "text-gray-300")}>
          NutriLens AI · Est. 2026 · Built for Peak Performance
        </footer>
      </div>
    </div>
  );
}

// ─── Mount ────────────────────────────────────────────────────────────────────
const rootEl = document.getElementById("root");
if (rootEl) ReactDOM.createRoot(rootEl).render(<NutriLensApp />);
