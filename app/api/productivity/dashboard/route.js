import { auth } from "@/auth";
import { connectDb } from "@/lib/db";
import { apiError, AppError } from "@/lib/errors";
import { resolveSessionUserId } from "@/lib/middleware/api";
import { Achievement } from "@/models/Achievement";
import { ActivityLog } from "@/models/ActivityLog";
import { Goal } from "@/models/Goal";
import { Habit } from "@/models/Habit";
import { HabitLog } from "@/models/HabitLog";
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

    const [todaysTasks, todaysHabits, upcomingGoals, recentActivity, recentAchievements, completedTasks, totalTasks, habitLogs] = await Promise.all([
      Task.find({ user, isDeleted: false, deadline: { $gte: start, $lt: end } }).sort({ pinned: -1, deadline: 1 }).limit(10).lean(),
      Habit.find({ user, isDeleted: false, status: "active" }).sort({ createdAt: -1 }).limit(10).lean(),
      Goal.find({ user, isDeleted: false, status: { $in: ["active", "not_started"] }, deadline: { $gte: new Date() } }).sort({ deadline: 1 }).limit(6).lean(),
      ActivityLog.find({ user, isDeleted: false }).sort({ occurredAt: -1 }).limit(12).lean(),
      Achievement.find({ user, isDeleted: false }).sort({ earnedAt: -1 }).limit(8).lean(),
      Task.countDocuments({ user, isDeleted: false, status: "completed" }),
      Task.countDocuments({ user, isDeleted: false }),
      HabitLog.find({ user, isDeleted: false }).sort({ date: -1 }).limit(365).lean()
    ]);

    const productivityPercentage = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;
    const currentStreak = habitLogs.filter((log) => log.status === "completed").length;

    return Response.json({
      success: true,
      widgets: {
        todaysTasks,
        todaysHabits,
        upcomingGoals,
        recentActivity,
        recentAchievements,
        currentStreak,
        longestStreak: currentStreak,
        productivityPercentage
      }
    });
  } catch (error) {
    return apiError(error);
  }
}
