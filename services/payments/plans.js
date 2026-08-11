export const FREE_AI_DAILY_LIMIT = 20;

export const PLANS = {
  free: {
    key: "free",
    name: "Free",
    price: 0,
    interval: "free",
    features: [
      "Unlimited Tasks",
      "Unlimited Habits",
      "Unlimited Goals",
      "Calendar",
      "Heatmap",
      "Streaks",
      "Achievements",
      "Badges",
      "Basic Analytics",
      "Basic Dashboard",
      "Basic Search",
      "Basic AI",
      "Maximum 20 AI Requests Per Day",
      "Basic Daily Planner",
      "Basic Timeline",
      "Basic Win Journal",
      "Basic Reflections"
    ]
  },
  momentum_brain_monthly: {
    key: "momentum_brain",
    billingCycle: "monthly",
    name: "Momentum Brain",
    price: 9900,
    displayPrice: "₹99/month",
    interval: "month"
  },
  momentum_brain_yearly: {
    key: "momentum_brain",
    billingCycle: "yearly",
    name: "Momentum Brain",
    price: 82800,
    displayPrice: "₹69/month billed annually",
    interval: "year"
  }
};

export const MOMENTUM_BRAIN_FEATURES = [
  "Unlimited AI",
  "Unlimited AI Chat",
  "Unlimited Memories",
  "Unlimited Timeline",
  "Unlimited Win Journal",
  "Unlimited AI Reports",
  "Unlimited Reflections",
  "Unlimited AI Coach",
  "Unlimited AI Decisions",
  "Unlimited AI Suggestions",
  "AI Suggested Quizzes",
  "Study Focus Memory",
  "Personalized Syllabus Coaching",
  "Unlimited AI Planning",
  "Unlimited AI Conversations",
  "Unlimited AI Timeline Analysis",
  "Unlimited Future You",
  "Unlimited Voice Commands",
  "Unlimited Smart Scheduling",
  "Priority AI Processing",
  "Advanced Analytics",
  "Export Reports",
  "Priority Features",
  "Early Access Features",
  "Everything included in Free"
];

export const PREMIUM_FEATURES = new Set([
  "unlimited_ai",
  "coach",
  "timeline_analysis",
  "future_you",
  "voice",
  "unlimited_memory",
  "advanced_reports",
  "smart_schedule",
  "ai_decisions",
  "ai_suggested_quiz",
  "advanced_analytics"
]);
