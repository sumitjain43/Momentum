PROMPT 1 – PART 2 (Core Productivity Modules)

You are continuing the existing Momentum project.

This is Prompt 1 – Part 2.

IMPORTANT

DO NOT rewrite any existing code.

DO NOT change the folder structure.

DO NOT replace existing UI.

DO NOT modify existing authentication.

DO NOT change the project architecture.

Simply EXTEND the existing application.

Everything created in Prompt 1 Part 1 must continue working exactly as before.

---

YOUR GOAL

Implement the complete productivity engine for Momentum.

Momentum is not just a task manager.

Every module should be designed to scale to millions of users.

Everything should be modular.

Everything should be reusable.

Everything should be production ready.

---

DATABASE MODELS

Create optimized MongoDB models using Mongoose.

Design proper relationships.

Create models for

Users

Tasks

SubTasks

Habits

HabitLogs

Goals

GoalMilestones

Achievements

Badges

Categories

ActivityLogs

CalendarEvents

Settings

SearchHistory

Analytics

Each model should include

createdAt

updatedAt

soft delete support

indexes

validation

proper references

---

TASK MANAGEMENT

Build a complete task management system.

Users should be able to

Create Tasks

Edit Tasks

Delete Tasks

Archive Tasks

Restore Tasks

Duplicate Tasks

Complete Tasks

Undo Completion

Pin Tasks

Favorite Tasks

Create Recurring Tasks

Task Fields

Title

Description

Priority

Category

Deadline

Reminder Time

Estimated Duration

Tags

Color

Notes

Attachments

Status

Completion Percentage

Recurring Rules

---

TASK FILTERS

Create advanced filtering.

By

Status

Priority

Date

Category

Tags

Completed

Pending

Archived

Favorites

Pinned

Upcoming

Overdue

Today

Tomorrow

This Week

This Month

---

TASK SEARCH

Implement global search.

Instant search.

Debounced search.

Search by

Title

Description

Category

Tags

Notes

---

SUBTASKS

Every task should support unlimited subtasks.

Each subtask has

Title

Status

Order

Completion

Progress

Parent Task

Drag and Drop Reordering.

---

TASK CATEGORIES

Users can create unlimited categories.

Examples

Study

Coding

Health

Fitness

Reading

Business

Finance

Meditation

Personal

Work

Users can customize

Icon

Color

Name

---

RECURRING TASKS

Support

Daily

Weekly

Monthly

Yearly

Custom

Custom intervals

Weekdays

Weekends

Selected Days

---

HABIT TRACKER

Create a complete habit tracking system.

Users can

Create Habit

Edit Habit

Delete Habit

Pause Habit

Resume Habit

Complete Habit

Skip Habit

Habit Types

Daily

Weekly

Monthly

Examples

Drink Water

Workout

Meditation

Reading

Coding

Journal

Walking

Sleep

---

HABIT ANALYTICS

Display

Completion Rate

Longest Habit

Current Habit Streak

Missed Days

Monthly Progress

Weekly Progress

Yearly Progress

Beautiful charts.

---

GOAL SYSTEM

Users can create goals.

Goal Examples

Get Fit

Crack GATE

Learn MERN

Read 50 Books

Save ₹1,00,000

Start Business

Each Goal includes

Title

Description

Deadline

Priority

Category

Target

Progress

Milestones

Status

Notes

---

GOAL MILESTONES

Every Goal supports milestones.

Users can

Add

Edit

Delete

Complete

Reorder

Track milestone progress.

---

GOAL DASHBOARD

Display

Goal Completion

Upcoming Milestones

Completed Goals

Active Goals

Progress Charts

---

CALENDAR

Implement FullCalendar.

Support

Month View

Week View

Day View

Agenda View

Display

Tasks

Habits

Goals

Deadlines

Events

Users can drag and drop tasks to new dates.

---

ACTIVITY LOG

Track every important user action.

Examples

Task Created

Task Completed

Habit Completed

Goal Completed

Profile Updated

Store timestamps.

Display activity history.

---

BADGE SYSTEM

Badges NEVER disappear.

Examples

7 Day Streak

21 Day Streak

30 Day Streak

50 Day Streak

100 Day Streak

180 Day Streak

365 Day Streak

500 Day Streak

1000 Day Streak

Display badges beautifully.

---

STREAK SYSTEM

A streak only increases when

All required daily tasks

AND

All required habits

are completed.

If the user misses a day

Current streak resets

Longest streak remains

Badges remain forever

---

HEATMAP

Create a GitHub / LeetCode style heatmap.

Green shades

Daily completion

Weekly

Monthly

Yearly

Lifetime

Beautiful animations.

---

ANALYTICS

Create a powerful analytics dashboard.

Display

Daily Progress

Weekly Progress

Monthly Progress

Task Completion

Habit Completion

Goal Progress

Productivity Percentage

Streak Statistics

Category Breakdown

Completion Trends

Use Recharts.

---

DASHBOARD IMPROVEMENTS

Add widgets.

Today's Tasks

Today's Habits

Upcoming Goals

Recent Activity

Current Streak

Longest Streak

Productivity Graph

Calendar Preview

Quick Add Button

Recent Achievements

Everything should update automatically.

---

SEARCH

Create one universal search.

Users should search

Tasks

Habits

Goals

Categories

Activity

Settings

Future AI Memory

Build search architecture to support future AI.

---

PROFILE IMPROVEMENTS

Show

Achievements

Badges

Current Streak

Longest Streak

Completion %

Member Since

Activity History

Goal Statistics

Habit Statistics

Task Statistics

---

SETTINGS

Users can manage

Theme

Language

Timezone

Profile

Password

Security

Notification Preferences (UI only)

Privacy

---

PERFORMANCE

Use

Pagination

Infinite Scroll where appropriate

Lazy Loading

Optimized Database Queries

React Memoization

Code Splitting

Virtual Lists if needed

---

ERROR HANDLING

Every API should return

Success

Error

Validation Messages

Proper Status Codes

Centralized Error Handler

---

STOP HERE

Do NOT implement

Gemini AI

AI Chat

AI Coach

AI Planner

AI Memory

AI Reports

Email

SMS

WhatsApp

Push Notifications

Subscriptions

Payments

Stripe

Razorpay

README

.env.example

Those will be implemented in later prompts.

Your job is to finish the complete productivity platform before adding AI and premium features.

Ensure all previous functionality remains fully intact.