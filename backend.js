// ═══════════════════════════════════════════════════════════════
//  NutriLens AI — Backend
//  Node.js + Express | Hackathon Edition
//  Run: node backend.js
// ═══════════════════════════════════════════════════════════════

const express    = require("express");
const cors       = require("cors");
const bodyParser = require("body-parser");
const multer     = require("multer");
const path       = require("path");

const app  = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ────────────────────────────────────────────────
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname)));   // serves index.html

// Multer — keep uploads in memory (no disk writes needed)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 },       // 20 MB max
});

// ─── AI Nutrition Twin Storage (In-Memory) ────────────────────
let USER_HISTORY = [];

// ═══════════════════════════════════════════════════════════════
//  KNOWLEDGE BASE
// ═══════════════════════════════════════════════════════════════

const FOOD_DB = {
  // ── Fruits ──────────────────────────────────────────────────
  apple:      { protein: "0.5g",  carbs: "25g",  fats: "0.3g"  },
  banana:     { protein: "1.3g",  carbs: "27g",  fats: "0.4g"  },
  mango:      { protein: "2.8g",  carbs: "50g",  fats: "1.3g"  },
  orange:     { protein: "1.2g",  carbs: "15g",  fats: "0.2g"  },
  strawberry: { protein: "1.0g",  carbs: "12g",  fats: "0.5g"  },
  blueberry:  { protein: "1.1g",  carbs: "21g",  fats: "0.5g"  },
  avocado:    { protein: "2.9g",  carbs: "12g",  fats: "21g"   },
  grape:      { protein: "1.1g",  carbs: "27g",  fats: "0.2g"  },
  // ── Vegetables ──────────────────────────────────────────────
  spinach:    { protein: "2.9g",  carbs: "3.6g", fats: "0.4g"  },
  broccoli:   { protein: "3.7g",  carbs: "11g",  fats: "0.6g"  },
  carrot:     { protein: "1.2g",  carbs: "12g",  fats: "0.3g"  },
  tomato:     { protein: "1.7g",  carbs: "7.8g", fats: "0.4g"  },
  cucumber:   { protein: "0.7g",  carbs: "3.6g", fats: "0.1g"  },
  kale:       { protein: "4.3g",  carbs: "9.0g", fats: "0.9g"  },
  // ── Grains ──────────────────────────────────────────────────
  rice:       { protein: "4.3g",  carbs: "45g",  fats: "0.4g"  },
  bread:      { protein: "9.0g",  carbs: "49g",  fats: "3.2g"  },
  pasta:      { protein: "8.1g",  carbs: "43g",  fats: "1.3g"  },
  oats:       { protein: "10.7g", carbs: "54g",  fats: "5.3g"  },
  quinoa:     { protein: "8.1g",  carbs: "39g",  fats: "3.5g"  },
  // ── Proteins ────────────────────────────────────────────────
  chicken:    { protein: "38g",   carbs: "0g",   fats: "19g"   },
  egg:        { protein: "6.3g",  carbs: "0.6g", fats: "5.3g"  },
  salmon:     { protein: "39g",   carbs: "0g",   fats: "22g"   },
  tofu:       { protein: "15g",   carbs: "4g",   fats: "9g"    },
  lentils:    { protein: "18g",   carbs: "40g",  fats: "0.8g"  },
  // ── Dairy ───────────────────────────────────────────────────
  milk:       { protein: "8.0g",  carbs: "12g",  fats: "8.0g"  },
  cheese:     { protein: "25g",   carbs: "1.3g", fats: "33g"   },
  yogurt:     { protein: "17g",   carbs: "6g",   fats: "0.7g"  },
  // ── Nuts & Seeds ────────────────────────────────────────────
  almonds:    { protein: "6.0g",  carbs: "6.1g", fats: "14g"   },
  walnuts:    { protein: "4.3g",  carbs: "3.9g", fats: "18.5g" },
  // ── Other ───────────────────────────────────────────────────
  chocolate:  { protein: "5g",    carbs: "60g",  fats: "31g"   },
  honey:      { protein: "0.1g",  carbs: "17g",  fats: "0g"    },
  coffee:     { protein: "0.3g",  carbs: "0g",   fats: "0g"    },
  olive_oil:  { protein: "0g",    carbs: "0g",   fats: "27g"   },
};

// ═══════════════════════════════════════════════════════════════
//  SMART RECIPE BANK  (ingredient-aware, mood-tagged, <15 min)
// ═══════════════════════════════════════════════════════════════

const RECIPE_BANK = [
  // ── Stressed ──────────────────────────────────────────────────
  { name: "Spinach & Walnut Calm Bowl",   mood: "stressed",  time: "10 min", diff: "Easy",   emoji: "🧘",
    uses: ["spinach","walnuts","olive_oil","quinoa"],
    reason: "Magnesium from spinach & walnuts actively lowers cortisol so you unwind faster." },
  { name: "Dark Chocolate Banana Bites",  mood: "stressed",  time: "8 min",  diff: "Easy",   emoji: "🍫",
    uses: ["chocolate","banana","almonds","honey"],
    reason: "Flavonoids trigger endorphin release while potassium steadies your heartbeat." },
  { name: "Golden Milk Oatmeal",          mood: "stressed",  time: "12 min", diff: "Easy",   emoji: "🥣",
    uses: ["oats","milk","honey"],
    reason: "Slow-release carbs + warm milk calm the nervous system and ease tension." },
  { name: "Avocado Cucumber Zen Wrap",    mood: "stressed",  time: "7 min",  diff: "Easy",   emoji: "🥒",
    uses: ["avocado","cucumber","tomato","olive_oil"],
    reason: "Healthy fats + hydration help regulate blood pressure when you're tense." },
  { name: "Blueberry Almond Stress Buster", mood: "stressed", time: "5 min", diff: "Easy",  emoji: "🫐",
    uses: ["blueberry","almonds","yogurt","honey"],
    reason: "Antioxidants + vitamin E protect brain cells from stress-related damage." },
  { name: "Cheesy Broccoli Melt",         mood: "stressed",  time: "10 min", diff: "Easy",   emoji: "🧀",
    uses: ["broccoli","cheese","bread"],
    reason: "B-vitamins in broccoli support serotonin production for a calmer mind." },
  { name: "Warm Kale & Egg Nest",         mood: "stressed",  time: "12 min", diff: "Easy",   emoji: "🥚",
    uses: ["kale","egg","olive_oil","tomato"],
    reason: "Choline in eggs supports neurotransmitter balance to ease anxious feelings." },

  // ── Tired ─────────────────────────────────────────────────────
  { name: "Iron-Boost Lentil Bowl",       mood: "tired",     time: "14 min", diff: "Easy",   emoji: "🍲",
    uses: ["lentils","spinach","tomato","carrot"],
    reason: "Iron + B-vitamins from lentils fight fatigue right at the source." },
  { name: "Avocado Egg Power Toast",      mood: "tired",     time: "8 min",  diff: "Easy",   emoji: "🥑",
    uses: ["avocado","egg","bread","tomato"],
    reason: "Healthy fats + complete protein deliver steady, crash-free energy." },
  { name: "Berry Banana Wake-Up Smoothie",mood: "tired",     time: "5 min",  diff: "Easy",   emoji: "🍓",
    uses: ["banana","blueberry","yogurt","honey"],
    reason: "Natural sugars + antioxidants kick-start your energy within minutes." },
  { name: "Chicken & Rice Energy Plate",  mood: "tired",     time: "14 min", diff: "Easy",   emoji: "🍗",
    uses: ["chicken","rice","broccoli","carrot"],
    reason: "Complete amino acids + complex carbs refuel depleted glycogen stores." },
  { name: "Oat & Mango Sunrise Bowl",     mood: "tired",     time: "10 min", diff: "Easy",   emoji: "🥭",
    uses: ["oats","mango","milk","almonds"],
    reason: "Slow-release oats paired with vitamin C from mango boost iron absorption." },
  { name: "Salmon Quinoa Quick Fix",      mood: "tired",     time: "14 min", diff: "Easy",   emoji: "🐟",
    uses: ["salmon","quinoa","spinach","olive_oil"],
    reason: "Omega-3s improve oxygen flow to muscles, fighting that sluggish feeling." },
  { name: "Pasta Pomodoro Pick-Me-Up",    mood: "tired",     time: "12 min", diff: "Easy",   emoji: "🍝",
    uses: ["pasta","tomato","olive_oil","cheese"],
    reason: "Fast carbs from pasta replenish energy reserves quickly and deliciously." },

  // ── Energetic ─────────────────────────────────────────────────
  { name: "Salmon & Kale Power Salad",    mood: "energetic", time: "12 min", diff: "Easy",   emoji: "⚡",
    uses: ["salmon","kale","quinoa","walnuts"],
    reason: "Omega-3s + complete protein sustain peak physical performance." },
  { name: "Tropical Protein Shake",       mood: "energetic", time: "5 min",  diff: "Easy",   emoji: "🥤",
    uses: ["banana","mango","yogurt","milk"],
    reason: "Fast-absorbing natural sugars fuel muscles for high-intensity output." },
  { name: "Chicken Avocado Power Wrap",   mood: "energetic", time: "10 min", diff: "Easy",   emoji: "💪",
    uses: ["chicken","avocado","tomato","spinach"],
    reason: "Lean protein + healthy fats keep you performing at your best all day." },
  { name: "Egg & Quinoa Protein Bowl",    mood: "energetic", time: "12 min", diff: "Easy",   emoji: "🥚",
    uses: ["egg","quinoa","broccoli","olive_oil"],
    reason: "All 9 essential amino acids in one bowl — perfect for muscle recovery." },
  { name: "Tofu Stir-Fry Express",        mood: "energetic", time: "14 min", diff: "Easy",   emoji: "🥡",
    uses: ["tofu","rice","carrot","broccoli"],
    reason: "Plant protein + complex carbs provide sustained athletic fuel." },
  { name: "Almond Berry Crunch Bowl",     mood: "energetic", time: "7 min",  diff: "Easy",   emoji: "🥜",
    uses: ["almonds","blueberry","oats","honey"],
    reason: "Crunchy healthy fats + antioxidants keep your body in peak mode." },

  // ── Default / Balanced ────────────────────────────────────────
  { name: "Rainbow Buddha Bowl",          mood: "default",   time: "14 min", diff: "Easy",   emoji: "🌈",
    uses: ["quinoa","avocado","carrot","spinach","tomato"],
    reason: "Diverse whole foods deliver a perfectly balanced macro profile." },
  { name: "Mediterranean Salmon Plate",   mood: "default",   time: "14 min", diff: "Easy",   emoji: "🫒",
    uses: ["salmon","olive_oil","cucumber","tomato"],
    reason: "Omega-3s support brain health and keep your mood stable throughout the day." },
  { name: "Berry Yogurt Parfait",         mood: "default",   time: "5 min",  diff: "Easy",   emoji: "🍇",
    uses: ["yogurt","blueberry","honey","almonds"],
    reason: "Probiotics + antioxidants nourish the gut-brain connection for total wellness." },
  { name: "Simple Cheese & Veggie Toast", mood: "default",   time: "8 min",  diff: "Easy",   emoji: "🧀",
    uses: ["bread","cheese","tomato","cucumber"],
    reason: "Calcium + fibre in a quick combo that satisfies without weighing you down." },
];

/**
 * Pick the 3 best recipes for a mood + detected ingredients.
 * Scoring: +3 per matching ingredient, +1 mood match bonus.
 * All recipes are under 15 min and realistically simple.
 */
function suggestRecipes(detectedKeys = [], mood = "default") {
  const moodKey = mood.toLowerCase().trim();
  const detected = new Set(detectedKeys.map(k => k.toLowerCase().replace(/\s+/g, "_")));

  const scored = RECIPE_BANK.map(recipe => {
    let score = 0;
    const matched = [];

    // Ingredient overlap
    for (const ing of recipe.uses) {
      if (detected.has(ing)) { score += 3; matched.push(ing); }
    }

    // Mood match bonus
    if (recipe.mood === moodKey || recipe.mood === "default") score += 1;
    // Strong mood-match bonus
    if (recipe.mood === moodKey) score += 2;

    return { ...recipe, score, matched };
  });

  // Sort by score desc, then by time (faster first)
  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return parseInt(a.time) - parseInt(b.time);
  });

  // Pick top 3 — prefer mood-matched, but allow best ingredient matches too
  const picked = [];
  const moodMatched = scored.filter(r => r.mood === moodKey);
  const others      = scored.filter(r => r.mood !== moodKey);

  // Take up to 2 from mood-matched, fill rest from best overall
  for (const r of moodMatched) { if (picked.length < 2) picked.push(r); }
  for (const r of others)      { if (picked.length < 3) picked.push(r); }
  // If we still need more mood-matched ones
  for (const r of moodMatched) { if (picked.length < 3 && !picked.includes(r)) picked.push(r); }

  return picked.map(r => ({
    name:    r.name,
    time:    r.time,
    diff:    r.diff,
    emoji:   r.emoji,
    reason:  r.reason,
    uses:    r.uses,
    matched: r.matched.map(k => k.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())),
  }));
}

// ═══════════════════════════════════════════════════════════════
//  HELPERS
// ═══════════════════════════════════════════════════════════════

/** Detect food names from the image filename (demo-mode vision). */
function detectFoodsFromFilename(filename = "") {
  const text = filename.toLowerCase().replace(/[\-_.]/g, " ");
  return Object.keys(FOOD_DB).filter(key =>
    text.includes(key.replace("_", " ")) || text.includes(key)
  );
}

/** Pad detected foods to a minimum of 4 items with random selections. */
function ensureMinimumFoods(detected, min = 4) {
  const all   = Object.keys(FOOD_DB);
  const found = [...detected];
  while (found.length < min) {
    const pick = all[Math.floor(Math.random() * all.length)];
    if (!found.includes(pick)) found.push(pick);
  }
  return found.slice(0, 7);   // cap at 7
}

/** Build a food response object from a key. */
function buildFoodObject(key) {
  const macro = FOOD_DB[key] || { protein: "2g", carbs: "10g", fats: "1g" };
  return {
    name:    key.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase()),
    protein: macro.protein,
    carbs:   macro.carbs,
    fats:    macro.fats,
  };
}

/**
 * Compute a Vitality Score (0–100).
 *
 * Logic:
 *   ▸ High-protein / high-fiber foods → BOOST score   (+15 – +18)
 *   ▸ Moderate whole foods            → mild boost    (+8 – +10)
 *   ▸ Junk / sugary / processed foods → PENALISE      (-3 – -5)
 *   ▸ Diversity bonus (eating varied foods)
 *   ▸ Protein-ratio bonus if >40 % are protein-rich
 *
 * Returns { score, message, breakdown }
 */
function computeVitalityScore(foodNames = []) {
  if (!foodNames.length) return { score: 0, message: "Upload a photo to get your score!", breakdown: null, sassySuggestion: null };

  // ── Tier definitions ──────────────────────────────────────────
  // SUPERFOODS: high protein OR high fibre
  const SUPERFOOD = ["spinach","kale","salmon","quinoa","blueberry","avocado",
                     "walnuts","lentils","broccoli","tofu","almonds","egg"];
  // WHOLESOME: good nutrition, moderate protein/fibre
  const WHOLESOME = ["chicken","oats","yogurt","carrot","tomato","apple",
                     "orange","banana","cucumber","grape","strawberry","milk"];
  // JUNK / SUGAR: actively deduct points
  const JUNK      = ["chocolate","honey","cheese","bread","pasta","rice","coffee","olive_oil"];

  let proteinPts = 0;   // protein & fibre contribution
  let balancePts = 0;   // overall balance
  let junkPenalty = 0;  // sugar / junk deduction
  let superCount = 0;
  const seen = new Set();

  for (const raw of foodNames) {
    const key = raw.toLowerCase().replace(/\s+/g, "_");
    if (seen.has(key)) continue;
    seen.add(key);

    if (SUPERFOOD.includes(key)) {
      proteinPts += 16;
      balancePts += 5;
      superCount++;
    } else if (WHOLESOME.includes(key)) {
      proteinPts += 6;
      balancePts += 8;
    } else if (JUNK.includes(key)) {
      junkPenalty += 4;       // each junk item drags score down
      balancePts += 2;        // still some caloric value
    } else {
      proteinPts += 4;       // unknown — give a small benefit
      balancePts += 4;
    }
  }

  // ── Bonuses & penalties ───────────────────────────────────────
  // Diversity: eating ≥4 different items is rewarded
  const diversityBonus = Math.min(12, seen.size * 2);

  // Protein-ratio bonus: if >40% of foods are superfoods
  const proteinRatio = seen.size > 0 ? superCount / seen.size : 0;
  const proteinBonus = proteinRatio >= 0.4 ? 8 : proteinRatio >= 0.25 ? 4 : 0;

  // ── Combine ───────────────────────────────────────────────────
  const rawScore = proteinPts + balancePts + diversityBonus + proteinBonus - (junkPenalty * 2);
  const score = Math.max(5, Math.min(100, Math.round(rawScore)));

  // ── Friendly message ──────────────────────────────────────────
  const message =
    score >= 85 ? "Great choice! Your body will love this! 🌟"   :
    score >= 70 ? "Great choice! Solid nutritional balance! 💚"  :
    score >= 55 ? "Nice pick — a few more greens would be perfect! 👍" :
    score >= 40 ? "Could be better — try adding protein or veggies! 🥦" :
    score >= 25 ? "Could be better — swap some junk for whole foods! 🔄" :
                  "Could be better — this needs a nutritional upgrade! 💪";

  // ── Breakdown (for the frontend mini-bars) ────────────────────
  const breakdown = {
    protein:   Math.max(0, Math.min(40, Math.round(proteinPts * 0.55))),
    balance:   Math.max(0, Math.min(30, Math.round(balancePts * 0.75))),
    diversity: Math.max(0, Math.min(20, diversityBonus + proteinBonus)),
    penalty:   Math.max(0, Math.min(10, junkPenalty * 2)),
  };

  // ── Snack Reality Check (Sassy Suggestion) ────────────────────
  let sassySuggestion = null;
  if (junkPenalty > 0) {
    const sassyLines = [
      "I see that {junk}. Cute. How about swapping it for {superfood}?",
      "A bit of {junk} never hurt anyone... but {superfood} actively helps!",
      "{junk}? Someone's treating themselves! Next time, sneak in some {superfood}.",
      "Plot twist: replace that {junk} with {superfood} and watch your vitality soar.",
      "Listen, I respect the {junk} choice, but a true wellness warrior would add {superfood}."
    ];
    const foundJunk = [...seen].find(item => JUNK.includes(item));
    const randomSuperfood = SUPERFOOD[Math.floor(Math.random() * SUPERFOOD.length)];
    if (foundJunk) {
      const junkName = foundJunk.replace(/_/g, " ").replace(/\\b\\w/g, c => c.toUpperCase());
      const superfoodName = randomSuperfood.replace(/_/g, " ").replace(/\\b\\w/g, c => c.toUpperCase());
      const line = sassyLines[Math.floor(Math.random() * sassyLines.length)];
      sassySuggestion = line.replace("{junk}", junkName).replace("{superfood}", superfoodName);
    }
  }

  return { score, message, breakdown, sassySuggestion };
}

// ═══════════════════════════════════════════════════════════════
//  FOOD PERSONALITY INSIGHT
// ═══════════════════════════════════════════════════════════════

/**
 * Generate a short, futuristic "Food Personality Insight" (≤ 2 lines).
 * Reads the category breakdown and picks a personality archetype.
 */
function generateFoodPersonality(foodKeys = [], mood = "default") {
  const CATEGORY_MAP = {
    apple:"fruit", banana:"fruit", mango:"fruit", orange:"fruit",
    strawberry:"fruit", blueberry:"fruit", avocado:"fruit", grape:"fruit",
    spinach:"vegetable", broccoli:"vegetable", carrot:"vegetable",
    tomato:"vegetable", cucumber:"vegetable", kale:"vegetable",
    rice:"grain", bread:"grain", pasta:"grain", oats:"grain", quinoa:"grain",
    chicken:"protein", egg:"protein", salmon:"protein", tofu:"protein", lentils:"protein",
    milk:"dairy", cheese:"dairy", yogurt:"dairy",
    almonds:"nut", walnuts:"nut",
    chocolate:"sweet", honey:"sweet", coffee:"beverage", olive_oil:"fat",
  };

  const cats = {};
  for (const key of foodKeys) {
    const cat = CATEGORY_MAP[key] || "other";
    cats[cat] = (cats[cat] || 0) + 1;
  }

  const total = foodKeys.length || 1;
  const pct = (cat) => ((cats[cat] || 0) / total);

  // Build traits from category ratios
  const traits = [];
  if (pct("protein") >= 0.3)    traits.push("high-performance");
  if (pct("vegetable") >= 0.3)  traits.push("plant-powered");
  if (pct("fruit") >= 0.3)      traits.push("vibrant");
  if (pct("grain") >= 0.25)     traits.push("grounded");
  if (pct("nut") >= 0.15)       traits.push("brain-fueled");
  if (pct("dairy") >= 0.2)      traits.push("comfort-seeking");
  if (pct("sweet") >= 0.15)     traits.push("reward-driven");
  if (pct("fat") >= 0.15)       traits.push("indulgent");
  if (pct("beverage") >= 0.1)   traits.push("ritual-oriented");

  // Diversity trait
  const uniqueCats = Object.keys(cats).length;
  if (uniqueCats >= 4) traits.push("balanced");
  if (uniqueCats <= 2) traits.push("focused");

  // Map trait combos → personality insights
  const INSIGHTS = [
    { match: ["high-performance", "plant-powered"], text: "This plate radiates disciplined energy — you eat like someone who benchmarks their biology." },
    { match: ["high-performance", "grounded"],      text: "Structured fuel meets endurance thinking. This is the meal of someone who plans ahead." },
    { match: ["high-performance"],                   text: "Peak output energy detected. Your body reads this as a green light for performance." },
    { match: ["plant-powered", "vibrant"],           text: "Nature-first instincts with a glow-from-within strategy. Your cells are celebrating." },
    { match: ["plant-powered", "balanced"],          text: "A mindful curator of whole foods — this meal whispers longevity and clarity." },
    { match: ["plant-powered"],                      text: "Earth-powered and intentional. This is the plate of someone who listens to their body." },
    { match: ["vibrant", "brain-fueled"],            text: "Color meets cognition — antioxidants and omega-rich fats in one smart combo." },
    { match: ["vibrant"],                            text: "Bright, fresh, alive. This meal signals someone who values feeling light and energized." },
    { match: ["grounded", "comfort-seeking"],        text: "Warm stability meets comfort cravings. This meal gives 'cozy productivity' energy." },
    { match: ["grounded", "balanced"],               text: "Steady-state fueling with macro awareness. You eat like someone who respects the process." },
    { match: ["grounded"],                           text: "Solid foundation energy — complex carbs keeping your engine steady all day." },
    { match: ["brain-fueled"],                       text: "Cognitive optimization mode: healthy fats priming your neural pathways for deep work." },
    { match: ["comfort-seeking", "reward-driven"],   text: "Comfort-first with a sweet finish — your palate craves joy, and honestly, same." },
    { match: ["comfort-seeking"],                    text: "Comfort-coded nutrition — this meal wraps your nervous system in a warm blanket." },
    { match: ["reward-driven"],                      text: "Treat-yourself energy with a dash of sweetness. Balance this with protein next time." },
    { match: ["balanced"],                           text: "Nutritional equilibrium achieved. This plate reads like a wellness algorithm at work." },
    { match: ["focused"],                            text: "Minimal but intentional — you know exactly what fuel your body needs right now." },
    { match: ["indulgent"],                          text: "Rich, unapologetic flavors. Your taste buds are living their best life today." },
    { match: ["ritual-oriented"],                    text: "Routine-driven with purpose — every sip and bite calibrated for your rhythm." },
  ];

  // Find best-matching insight (most trait overlap)
  let bestInsight = null;
  let bestScore = 0;
  for (const entry of INSIGHTS) {
    const matchCount = entry.match.filter(t => traits.includes(t)).length;
    if (matchCount === entry.match.length && matchCount > bestScore) {
      bestScore = matchCount;
      bestInsight = entry.text;
    }
  }

  // Mood color if nothing matched
  if (!bestInsight) {
    const moodFallback = {
      stressed:  "This meal carries calming potential — your food choices are self-soothing by design.",
      tired:     "Recovery fuel detected. This plate is your body's way of asking for a recharge.",
      energetic: "High-octane selection — you're fueling for action and your plate proves it.",
      default:   "A unique combination that reflects your instincts. Trust your palate's intelligence.",
    };
    bestInsight = moodFallback[mood] || moodFallback.default;
  }

  return bestInsight;
}

// ═══════════════════════════════════════════════════════════════
//  WELLNESS PREDICTION
// ═══════════════════════════════════════════════════════════════

/**
 * Predict how a meal might affect Energy, Focus, and Mood.
 * Returns { energy: string, focus: string, mood: string }
 */
function generateWellnessPrediction(foodKeys = []) {
  const CATS = {
    apple:"fruit", banana:"fruit", mango:"fruit", orange:"fruit",
    strawberry:"fruit", blueberry:"fruit", avocado:"fruit", grape:"fruit",
    spinach:"vegetable", broccoli:"vegetable", carrot:"vegetable",
    tomato:"vegetable", cucumber:"vegetable", kale:"vegetable",
    rice:"grain", bread:"grain", pasta:"grain", oats:"grain", quinoa:"grain",
    chicken:"protein", egg:"protein", salmon:"protein", tofu:"protein", lentils:"protein",
    milk:"dairy", cheese:"dairy", yogurt:"dairy",
    almonds:"nut", walnuts:"nut",
    chocolate:"sweet", honey:"sweet", coffee:"beverage", olive_oil:"fat",
  };

  const counts = {};
  for (const key of foodKeys) {
    const cat = CATS[key] || "other";
    counts[cat] = (counts[cat] || 0) + 1;
  }
  const total = foodKeys.length || 1;
  const pct = (cat) => (counts[cat] || 0) / total;

  const hasProtein  = pct("protein") >= 0.15;
  const hasGrain    = pct("grain") >= 0.15;
  const hasVeg      = pct("vegetable") >= 0.15;
  const hasFruit    = pct("fruit") >= 0.15;
  const hasNuts     = pct("nut") >= 0.1;
  const hasSweet    = pct("sweet") >= 0.1;
  const hasCoffee   = foodKeys.includes("coffee");
  const hasFat      = pct("fat") >= 0.1 || pct("nut") >= 0.15;
  const hasSalmon   = foodKeys.includes("salmon");
  const hasOats     = foodKeys.includes("oats");

  // ── Energy prediction ─────────────────────────────────────
  let energy;
  if (hasSweet && !hasProtein)
    energy = "Quick spike followed by a likely dip — pair with protein next time for steadier fuel.";
  else if (hasProtein && hasGrain)
    energy = "Sustained energy ahead — this combo releases fuel gradually over the next few hours.";
  else if (hasOats)
    energy = "Slow-burn energy from complex carbs — you'll feel powered well past lunchtime.";
  else if (hasCoffee && hasProtein)
    energy = "Caffeine plus protein creates a smooth, alert energy curve without the jitters.";
  else if (hasCoffee && !hasProtein)
    energy = "Caffeine without much fuel may give a short boost — consider adding something solid.";
  else if (hasProtein)
    energy = "Protein-forward fuel — steady energy without the crash, perfect for a productive stretch.";
  else if (hasFruit && hasNuts)
    energy = "Natural sugars paired with healthy fats — a clean energy combo that keeps you moving.";
  else if (hasGrain)
    energy = "Carb-driven energy — effective but may taper off in a couple of hours.";
  else
    energy = "Light fuel detected — enough for easy tasks but consider adding more sustenance.";

  // ── Focus prediction ──────────────────────────────────────
  let focus;
  if (hasSalmon || (hasNuts && hasVeg))
    focus = "Omega-3s and micronutrients support clear thinking — expect a mentally sharp afternoon.";
  else if (hasNuts)
    focus = "Healthy fats are priming your brain — good conditions for deep work and creativity.";
  else if (hasVeg && hasProtein)
    focus = "Balanced macros keep blood sugar steady — that means fewer distractions, more flow state.";
  else if (hasSweet)
    focus = "Sugar may scatter your attention after the initial buzz — keep water nearby.";
  else if (hasCoffee)
    focus = "Caffeine sharpens short-term focus, but the effect fades — use the window wisely.";
  else if (hasVeg)
    focus = "Nutrient-dense greens support cognitive clarity without weighing you down.";
  else
    focus = "Neutral focus forecast — this meal won't hinder you, but brain-boosting fats could help.";

  // ── Mood prediction ───────────────────────────────────────
  let moodPred;
  if (hasSweet && hasFruit)
    moodPred = "A feel-good mix of natural and indulgent sweetness — serotonin-friendly in moderation.";
  else if (hasSweet)
    moodPred = "Instant comfort hit, but mood may dip as sugar wears off — balance is key.";
  else if (hasVeg && hasFruit)
    moodPred = "Micronutrient-rich choices support stable mood chemistry — your gut-brain axis approves.";
  else if (hasProtein && hasVeg)
    moodPred = "This combination supports neurotransmitter production — calm, steady mood likely.";
  else if (hasSalmon)
    moodPred = "Omega-3s are linked to emotional balance — this is a mood-stabilizing powerhouse.";
  else if (hasOats)
    moodPred = "Complex carbs gently raise serotonin — expect a calm, grounded feeling.";
  else if (hasFruit)
    moodPred = "Fresh and light — the kind of meal that leaves you feeling optimistic and clear.";
  else
    moodPred = "Neutral mood impact — nothing here will drag you down, but greens could lift you up.";

  return { energy, focus, mood: moodPred };
}

// ═══════════════════════════════════════════════════════════════
//  SUSTAINABILITY SCORE
// ═══════════════════════════════════════════════════════════════

function generateSustainabilityScore(foodKeys = []) {
  // Simple heuristic: local/plant-based items score higher, heavily processed or high-carbon items score lower.
  const ECO_SCORES = {
    apple:90, banana:80, mango:75, orange:85, strawberry:85, blueberry:85, avocado:60, grape:85,
    spinach:95, broccoli:95, carrot:95, tomato:90, cucumber:90, kale:95,
    rice:70, bread:75, pasta:75, oats:90, quinoa:80,
    chicken:50, egg:65, salmon:40, tofu:85, lentils:95,
    milk:60, cheese:45, yogurt:60,
    almonds:55, walnuts:70,
    chocolate:50, honey:80, coffee:40, olive_oil:75,
  };

  if (foodKeys.length === 0) return { score: 0, label: "Unknown 🤷", message: "Add foods to calculate sustainability." };

  let totalScore = 0;
  for (const key of foodKeys) {
    totalScore += (ECO_SCORES[key] || 70); // Default to 70 for unknown items
  }

  // Calculate average, then add a small bonus for having diverse plant-based ingredients (efficiency)
  let avgScore = Math.round(totalScore / foodKeys.length);
  
  // Bonus for plant diversity (simple proxy: lots of ingredients usually means more veggies/grains here)
  if (foodKeys.length > 3) avgScore += 5;
  if (avgScore > 100) avgScore = 100;

  let label = "Eco Smart 🌱";
  let message = "This meal has a great carbon footprint and uses efficient ingredients.";

  if (avgScore >= 90) {
    label = "Low Waste Meal ♻️";
    message = "Outstanding! This meal is highly sustainable with minimal environmental impact.";
  } else if (avgScore >= 75) {
    label = "Eco Smart 🌱";
    message = "Great choice! Plant-forward and resource-efficient.";
  } else if (avgScore >= 60) {
    label = "Moderate Impact ⚖️";
    message = "A balanced footprint. Consider swapping one protein source for lentils or tofu to boost this score.";
  } else {
    label = "High Footprint 👣";
    message = "Resource-intensive meal. Try incorporating more local vegetables or plant-based proteins next time.";
  }

  return { score: avgScore, label, message };
}

// ═══════════════════════════════════════════════════════════════
//  AI NUTRITION TWIN (Pattern Recognition)
// ═══════════════════════════════════════════════════════════════

/**
 * Generate a personalized "Nutrition Twin" insight based on history.
 * Detects patterns in category usage and timing.
 */
function generateNutritionTwinInsight(history = [], currentFoods = []) {
  if (history.length < 2) {
    return {
      title: "Twin Sync Initiated",
      insight: "I'm learning your palate. Every upload helps me mirror your biology.",
      sync: 15
    };
  }

  const CATEGORY_MAP = {
    apple:"fruit", banana:"fruit", mango:"fruit", orange:"fruit", strawberry:"fruit", blueberry:"fruit", avocado:"fruit", grape:"fruit",
    spinach:"vegetable", broccoli:"vegetable", carrot:"vegetable", tomato:"vegetable", cucumber:"vegetable", kale:"vegetable",
    rice:"grain", bread:"grain", pasta:"grain", oats:"grain", quinoa:"grain",
    chicken:"protein", egg:"protein", salmon:"protein", tofu:"protein", lentils:"protein",
    milk:"dairy", cheese:"dairy", yogurt:"dairy",
    almonds:"nut", walnuts:"nut",
    chocolate:"sweet", honey:"sweet", coffee:"beverage", olive_oil:"fat",
  };

  const hour = new Date().getHours();
  const timeLabel = hour < 11 ? "morning" : hour < 16 ? "afternoon" : "evening";
  
  // Flatten all past items to see most common categories
  const allPastKeys = history.flatMap(h => h.foods);
  const catCounts = {};
  allPastKeys.forEach(k => {
    const cat = CATEGORY_MAP[k] || "other";
    catCounts[cat] = (catCounts[cat] || 0) + 1;
  });

  const sortedCats = Object.entries(catCounts).sort((a,b) => b[1] - a[1]);
  const topCat = sortedCats[0][0];

  // Logic for specific patterns
  let insight = "Your nutritional signature is becoming clearer with every choice.";
  let title = "Palate Pattern Detected";

  if (topCat === "protein" && timeLabel === "evening") {
    insight = "You usually gravitate towards high-protein repairs in the evening. Your muscles thank you.";
  } else if (topCat === "fruit" || topCat === "sweet") {
    insight = "You tend to seek quick-energy dopamine hits when your mood shifts. Mindful sweetening detected.";
  } else if (topCat === "vegetable") {
    insight = "Consistency in greens detected. Your cellular vitality is being maintained at a premium level.";
  } else if (allPastKeys.length > 5 && timeLabel === "afternoon") {
    insight = "You prefer grounding grains for your mid-day fuel. Excellent for sustained cognitive focus.";
  } else if (history.some(h => h.mood === "stressed")) {
    insight = "I've noticed you choose comfort-rich dairy or fats when stress levels peak. Synchronizing recovery.";
  }

  return {
    title,
    insight,
    sync: Math.min(98, 15 + (history.length * 8))
  };
}


// ═══════════════════════════════════════════════════════════════
//  ROUTES
// ═══════════════════════════════════════════════════════════════

// ── Health check ────────────────────────────────────────────────
app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "NutriLens AI", version: "3.0.0" });
});

// ────────────────────────────────────────────────────────────────
//  POST /analyze-food
//  Input : multipart image file
//  Output: { foods: [{ name, protein, carbs, fats }] }
// ────────────────────────────────────────────────────────────────
app.post("/analyze-food", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No image file provided." });
    }

    // Simulated AI vision delay (realistic demo feel)
    await new Promise(r => setTimeout(r, 900 + Math.random() * 600));

    const detected  = detectFoodsFromFilename(req.file.originalname);
    const foodKeys  = ensureMinimumFoods(detected);
    const foods     = foodKeys.map(buildFoodObject);

    res.json({ foods });

  } catch (err) {
    console.error("[/analyze-food]", err.message);
    res.status(500).json({ error: "Food analysis failed. Please try again." });
  }
});

// ────────────────────────────────────────────────────────────────
//  POST /suggest-recipes
//  Input : { foods: string[], mood: string }
//  Output: { recipes: [{ name, time, diff, emoji, reason, uses, matched }] }
// ────────────────────────────────────────────────────────────────
app.post("/suggest-recipes", (req, res) => {
  try {
    const { foods = [], mood = "default" } = req.body;
    const recipes = suggestRecipes(foods, mood);
    res.json({ recipes });
  } catch (err) {
    console.error("[/suggest-recipes]", err.message);
    res.status(500).json({ error: "Recipe suggestion failed. Please try again." });
  }
});

// ────────────────────────────────────────────────────────────────
//  POST /vitality-score
//  Input : { foods: string[] }
//  Output: { score: number, message: string }
// ────────────────────────────────────────────────────────────────
app.post("/vitality-score", (req, res) => {
  try {
    const { foods = [] } = req.body;

    if (!Array.isArray(foods)) {
      return res.status(400).json({ error: "foods must be an array of food names." });
    }

    const result = computeVitalityScore(foods);
    res.json(result);

  } catch (err) {
    console.error("[/vitality-score]", err.message);
    res.status(500).json({ error: "Vitality scoring failed. Please try again." });
  }
});

// ────────────────────────────────────────────────────────────────
//  POST /api/analyze   (unified endpoint the frontend uses)
//  Input : multipart image + mood + energyLevel fields
//  Output: { success, ingredients, recipes, vitality }
// ────────────────────────────────────────────────────────────────
app.post("/api/analyze", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: "Please share a photo of your meal first! 📸" });
    }

    // Simulated AI vision delay
    await new Promise(r => setTimeout(r, 900 + Math.random() * 600));

    const mood = (req.body.mood || "default").toLowerCase().trim();

    // 1. Detect foods
    const detected = detectFoodsFromFilename(req.file.originalname);
    const foodKeys = ensureMinimumFoods(detected);

    // Category map for richer ingredient data
    const CATEGORY_MAP = {
      apple:"fruit", banana:"fruit", mango:"fruit", orange:"fruit",
      strawberry:"fruit", blueberry:"fruit", avocado:"fruit", grape:"fruit",
      spinach:"vegetable", broccoli:"vegetable", carrot:"vegetable",
      tomato:"vegetable", cucumber:"vegetable", kale:"vegetable",
      rice:"grain", bread:"grain", pasta:"grain", oats:"grain", quinoa:"grain",
      chicken:"protein", egg:"protein", salmon:"protein", tofu:"protein", lentils:"protein",
      milk:"dairy", cheese:"dairy", yogurt:"dairy",
      almonds:"nut", walnuts:"nut",
      chocolate:"sweet", honey:"sweet", coffee:"beverage", olive_oil:"fat",
    };
    const CAL_MAP = {
      apple:95, banana:105, mango:201, orange:62, strawberry:49,
      blueberry:84, avocado:234, grape:104, spinach:23, broccoli:55,
      carrot:52, tomato:33, cucumber:16, kale:49, rice:206,
      bread:265, pasta:220, oats:307, quinoa:222, chicken:335,
      egg:78, salmon:367, tofu:144, lentils:230, milk:149,
      cheese:402, yogurt:100, almonds:164, walnuts:185,
      chocolate:546, honey:64, coffee:2, olive_oil:239,
    };

    const ingredients = foodKeys.map(key => {
      const macro = FOOD_DB[key] || { protein: "2g", carbs: "10g", fats: "1g" };
      return {
        name: key.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase()),
        protein: macro.protein,
        carbs:   macro.carbs,
        fats:    macro.fats,
        calories: CAL_MAP[key] || 120,
        category: CATEGORY_MAP[key] || "other",
        confidence: (0.78 + Math.random() * 0.2),   // 0.78 – 0.98
      };
    });

    // 2. Smart recipes — matched to YOUR ingredients + mood
    const recipes = suggestRecipes(foodKeys, mood);

    // 3. Vitality score
    const foodNames = foodKeys.map(k =>
      k.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())
    );
    const vitality = computeVitalityScore(foodNames);

    // 4. Food Personality Insight
    const foodPersonality = generateFoodPersonality(foodKeys, mood);

    // 5. Wellness Prediction
    const wellnessPrediction = generateWellnessPrediction(foodKeys);

    // 6. Sustainability Score
    const sustainability = generateSustainabilityScore(foodKeys);

    // 7. AI Nutrition Twin Insight
    const nutritionTwin = generateNutritionTwinInsight(USER_HISTORY, foodKeys);

    // Store this meal in history for next time
    USER_HISTORY.push({ foods: foodKeys, mood, timestamp: new Date() });

    res.json({
      success: true,
      ingredients,
      recipes,
      vitality,
      foodPersonality,
      wellnessPrediction,
      sustainability,
      nutritionTwin,
    });

  } catch (err) {
    console.error("[/api/analyze]", err.message);
    res.status(500).json({ success: false, error: "Oops, we couldn't analyze that meal. Let's try again! 🌿" });
  }
});
// ────────────────────────────────────────────────────────────────
//  POST /api/fridge-to-meal
//  Input : multipart image of a fridge
//  Output: { success, fridgeIngredients, recipes }
//  Recipes are filtered to only use available ingredients.
// ────────────────────────────────────────────────────────────────
app.post("/api/fridge-to-meal", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: "Please share a photo of your fridge first! 📸" });
    }

    // Simulated AI vision delay
    await new Promise(r => setTimeout(r, 800 + Math.random() * 500));

    // 1. Detect what's in the fridge (demo: from filename + random pad)
    const detected = detectFoodsFromFilename(req.file.originalname);
    const fridgeKeys = ensureMinimumFoods(detected, 5);

    const CATEGORY_MAP = {
      apple:"fruit", banana:"fruit", mango:"fruit", orange:"fruit",
      strawberry:"fruit", blueberry:"fruit", avocado:"fruit", grape:"fruit",
      spinach:"vegetable", broccoli:"vegetable", carrot:"vegetable",
      tomato:"vegetable", cucumber:"vegetable", kale:"vegetable",
      rice:"grain", bread:"grain", pasta:"grain", oats:"grain", quinoa:"grain",
      chicken:"protein", egg:"protein", salmon:"protein", tofu:"protein", lentils:"protein",
      milk:"dairy", cheese:"dairy", yogurt:"dairy",
      almonds:"nut", walnuts:"nut",
      chocolate:"sweet", honey:"sweet", coffee:"beverage", olive_oil:"fat",
    };

    const fridgeIngredients = fridgeKeys.map(key => ({
      name: key.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase()),
      category: CATEGORY_MAP[key] || "other",
      icon: categoryIcon(key),
    }));

    // 2. Find recipes where most/all ingredients are in the fridge
    const fridgeSet = new Set(fridgeKeys);

    const candidates = RECIPE_BANK.map(recipe => {
      const matched = recipe.uses.filter(ing => fridgeSet.has(ing));
      const missing = recipe.uses.filter(ing => !fridgeSet.has(ing));
      const coverage = matched.length / recipe.uses.length;
      return { ...recipe, matched, missing, coverage };
    });

    // Only keep recipes with ≥50% ingredient coverage, sorted by coverage desc
    const viable = candidates
      .filter(r => r.coverage >= 0.5)
      .sort((a, b) => {
        if (b.coverage !== a.coverage) return b.coverage - a.coverage;
        return parseInt(a.time) - parseInt(b.time);
      })
      .slice(0, 5);

    const recipes = viable.map(r => ({
      name:     r.name,
      time:     r.time,
      diff:     r.diff,
      emoji:    r.emoji,
      reason:   r.reason,
      uses:     r.uses,
      matched:  r.matched.map(k => k.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())),
      missing:  r.missing.map(k => k.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())),
      coverage: Math.round(r.coverage * 100),
    }));

    res.json({
      success: true,
      fridgeIngredients,
      recipes,
      tip: recipes.length > 0
        ? `Found ${recipes.length} recipes you can make with what's in your fridge!`
        : "We couldn't find a perfect match — try adding a few staples like eggs, rice, or bread.",
    });

  } catch (err) {
    console.error("[/api/fridge-to-meal]", err.message);
    res.status(500).json({ success: false, error: "We had trouble seeing your fridge. Make sure the lighting is good and try again! 🧊" });
  }
});

// Helper for fridge icon mapping
function categoryIcon(key) {
  const map = {
    apple:"🍎", banana:"🍌", mango:"🥭", orange:"🍊", strawberry:"🍓",
    blueberry:"🫐", avocado:"🥑", grape:"🍇", spinach:"🥬", broccoli:"🥦",
    carrot:"🥕", tomato:"🍅", cucumber:"🥒", kale:"🥬", rice:"🍚",
    bread:"🍞", pasta:"🍝", oats:"🥣", quinoa:"🌾", chicken:"🍗",
    egg:"🥚", salmon:"🐟", tofu:"🧈", lentils:"🫘", milk:"🥛",
    cheese:"🧀", yogurt:"🥛", almonds:"🥜", walnuts:"🥜",
    chocolate:"🍫", honey:"🍯", coffee:"☕", olive_oil:"🫒",
  };
  return map[key] || "🍽️";
}

// ═══════════════════════════════════════════════════════════════
//  START
// ═══════════════════════════════════════════════════════════════
app.listen(PORT, () => {
  console.log(`\n🌿  NutriLens AI  ·  v3.0.0`);
  console.log(`    ➜  http://localhost:${PORT}\n`);
  console.log(`    POST  /analyze-food     — image → food breakdown`);
  console.log(`    POST  /suggest-recipes  — mood  → recipe ideas`);
  console.log(`    POST  /vitality-score   — foods → wellness score\n`);
});

module.exports = app;
