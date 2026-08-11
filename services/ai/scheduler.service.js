import cron from "node-cron";

import { createCompanionMessage, generateEveningSummary, generateMorningBriefing, generateMonthlyReview, generateWeeklyReview, runAIAutomation } from "@/services/ai/automation.service";

const jobs = new Map();

export function registerAIBackgroundJobs(userProvider) {
  if (jobs.size) return jobs;

  const schedule = [
    ["morning-briefing", "0 7 * * *", generateMorningBriefing],
    ["evening-summary", "0 20 * * *", generateEveningSummary],
    ["daily-automation", "30 6 * * *", runAIAutomation],
    ["companion-check-in", "0 16 * * *", createCompanionMessage],
    ["weekly-review", "0 9 * * 0", generateWeeklyReview],
    ["monthly-review", "0 9 1 * *", generateMonthlyReview]
  ];

  for (const [name, expression, handler] of schedule) {
    jobs.set(
      name,
      cron.schedule(expression, async () => {
        const users = await userProvider();
        await Promise.all(users.map((user) => handler(user._id || user.id || user)));
      })
    );
  }

  return jobs;
}

export function stopAIBackgroundJobs() {
  for (const job of jobs.values()) job.stop();
  jobs.clear();
}
