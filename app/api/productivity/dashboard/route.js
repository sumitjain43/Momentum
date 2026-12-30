import { auth } from "@/auth";
import { connectDb } from "@/lib/db";
import { apiError, AppError } from "@/lib/errors";
import { resolveSessionUserId } from "@/lib/middleware/api";
import { Achievement } from "@/models/Achievement";
import { ActivityLog } from "@/models/ActivityLog";
import { Goal } from "@/models/Goal";
import { Habit } from "@/models/Habit";
import { Task } from "@/models/Task";

function todayRange() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start, end };
}

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id && !session?.user?.email) throw new AppError("Unauthorized", 401);
    await connectDb();
    const user = await resolveSessionUserId(session);
    const { start, end } = todayRange();

    const [todaysTasks, todaysHabits, upcomingGoals, recentActivity, recentAchievements, completedTasks, totalTasks] = await Promise.all([
      Task.find({ user, isDeleted: false, deadline: { $gte: start, $lt: end } }).sort({ pinned: -1, deadline: 1 }).limit(10).lean(),
      Habit.find({ user, isDeleted: false, status: "active" }).sort({ createdAt: -1 }).limit(10).lean(),
      Goal.find({ user, isDeleted: false, status: { $in: ["active", "not_started"] }, deadline: { $gte: new Date() } }).sort({ deadline: 1 }).limit(6).lean(),
      ActivityLog.find({ user, isDeleted: false }).sort({ occurredAt: -1 }).limit(12).lean(),
      Achievement.find({ user, isDeleted: false }).sort({ earnedAt: -1 }).limit(8).lean(),
      Task.countDocuments({ user, isDeleted: false, status: "completed" }),
      Task.countDocuments({ user, isDeleted: false })
    ]);

    const productivityPercentage = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;
    // A streak is consecutive days, not the total number of completed logs.
    // Habit streaks are maintained by the habit-log mutation service, so use
    // the persisted aggregate values instead of counting unrelated log rows.
    const currentStreak = Math.max(0, ...todaysHabits.map((habit) => habit.currentStreak || 0));
    const longestStreak = Math.max(0, ...todaysHabits.map((habit) => habit.longestStreak || 0));

    return Response.json({
      success: true,
      widgets: {
        todaysTasks,
        todaysHabits,
        upcomingGoals,
        recentActivity,
        recentAchievements,
        currentStreak,
        longestStreak,
        productivityPercentage
      }
    });
  } catch (error) {
    return apiError(error);
  }
}
