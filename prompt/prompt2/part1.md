PROMPT 2 – PART 1 (AI Brain & Second Brain)

You are continuing the existing Momentum project.

This is Prompt 2 – Part 1.

IMPORTANT

DO NOT rewrite existing code.

DO NOT modify authentication.

DO NOT change folder structure.

DO NOT redesign existing pages.

DO NOT remove any functionality from Prompt 1.

Only EXTEND the current project.

Momentum should continue working exactly as before while adding AI capabilities.

------------------------------------------------------------

PROJECT GOAL

Momentum should no longer be just a productivity app.

Momentum should become an AI Life Companion.

The AI should not only answer questions.

The AI should

Remember

Learn

Analyze

Predict

Suggest

Coach

Support

Encourage

The AI should proactively help users.

Think of Momentum as

"An AI that remembers your life."

------------------------------------------------------------

AI PROVIDER

Use

Google Gemini API

Use latest stable Gemini model.

Create reusable AI service architecture.

Never call Gemini directly from components.

Architecture

services/

ai/

gemini.service.js

memory.service.js

planner.service.js

coach.service.js

reflection.service.js

timeline.service.js

recommendation.service.js

future.service.js

score.service.js

chat.service.js

Every service should be independent.

Future AI providers should be replaceable without changing business logic.

------------------------------------------------------------

DATABASE

Create new MongoDB collections.

AI Memory

Reflections

Timeline

Win Journal

AI Conversations

AI Suggestions

AI Reports

Momentum Scores

Life Scores

AI Preferences

Recommendation History

Prompt History

Each collection should include

createdAt

updatedAt

indexes

references

------------------------------------------------------------

SECOND BRAIN

This is Momentum's biggest feature.

Implement a "Second Brain".

The AI should remember important information about the user.

Examples

"My GATE exam is on December 15."

"My birthday is June 10."

"My girlfriend's birthday is August 8."

"I usually study better at night."

"I don't like workouts in the morning."

"I want to become a Full Stack Developer."

"I have an interview next week."

Store memories permanently.

Categorize memories.

Examples

Personal

Education

Career

Relationships

Health

Finance

Travel

Goals

Habits

Preferences

Every memory should have

Title

Description

Importance

Category

Date

Related Goal

Related Task

Related Habit

Future Reminder

AI Confidence

Users can

View Memories

Edit Memories

Delete Memories

Pin Memories

Search Memories

------------------------------------------------------------

AI MEMORY ENGINE

The AI should automatically extract memories.

Example

User Reflection

"I have an interview on Monday."

Automatically create

Interview Memory

Reminder

Timeline Entry

The AI should intelligently identify

Birthdays

Exams

Trips

Meetings

Projects

Goals

Deadlines

without asking the user.

------------------------------------------------------------

SMART TASK CREATION

Users should create tasks using natural language.

Examples

Study React tomorrow at 7 PM.

Go to gym every Monday.

Call Mom every Sunday.

Read Atomic Habits for 30 minutes every night.

The AI converts text into structured tasks.

Automatically detect

Date

Time

Priority

Category

Repeating Schedule

Estimated Duration

------------------------------------------------------------

AI DAILY PLANNER

Every morning

The AI asks

"What are your priorities today?"

Based on

Goals

Habits

Tasks

Calendar

Deadlines

Previous Activity

The AI creates

Morning Schedule

Afternoon Schedule

Evening Schedule

Break Times

Focus Sessions

------------------------------------------------------------

SMART SCHEDULE

The AI should automatically optimize schedules.

Example

Meeting added at 4 PM.

AI automatically moves

Gym

Reading

Coding

without user intervention.

The user should approve changes.

------------------------------------------------------------

AI CONTEXT ENGINE

Every AI response must use context.

Context includes

Tasks

Goals

Habits

Calendar

Reflections

Timeline

Memories

Past Conversations

Preferences

Achievements

Never answer generically.

------------------------------------------------------------

AI CHAT

Create an AI Chat page.

The AI should know the user.

Examples

Why am I unproductive?

How close am I to my goals?

What should I focus on today?

How has my discipline changed?

The AI should answer using user data.

Never behave like generic ChatGPT.

------------------------------------------------------------

CONVERSATION MEMORY

Remember previous conversations.

Example

User

"I'll start waking up at 6 AM."

One month later

AI

"You've successfully maintained your 6 AM routine for 26 days."

------------------------------------------------------------

AI TIMELINE

Create a personal timeline.

Automatically add

Completed Goals

Achievements

Big Wins

New Habits

Milestones

Projects

Birthdays

Trips

Reflections

Important Events

Example

July 2026

Started learning MERN

August 2026

Completed first portfolio

October 2026

Reached 100-day streak

Timeline should feel like

"My Journey"

------------------------------------------------------------

WIN JOURNAL

Create a permanent Win Journal.

Whenever users

Complete Goals

Reach Streaks

Finish Projects

Get New Jobs

Finish Courses

Complete Books

Record achievements automatically.

The AI should celebrate milestones.

------------------------------------------------------------

AI RELATIONSHIP

The AI should become more personal over time.

Month 1

Good morning!

Month 6

Good morning.

Tuesday is usually your strongest coding day.

Month 12

Today marks one year since you started using Momentum.

You completed 2,318 tasks.

Maintained a 187-day streak.

Finished 4 major goals.

The AI should build long-term context.

------------------------------------------------------------

PROACTIVE AI

The AI should initiate conversations.

Examples

Your interview is in 3 days.

You usually skip workouts on Mondays.

Your reading streak is about to break.

You haven't reflected in 5 days.

Don't wait for the user.

The AI should intelligently help.

------------------------------------------------------------

STOP HERE

Do NOT implement

Momentum Score

Life Score

Productivity Score

Future You

AI Coach

Reflection Analysis

Weekly Reports

Monthly Reports

AI Motivation

Email

SMS

WhatsApp

Push Notifications

Voice Assistant

Subscription

Payments

Razorpay

Stripe

README

.env.example

These belong to Prompt 2 Part 2, Prompt 2 Part 3 and later prompts.

Your objective is to build Momentum's AI Brain and Second Brain architecture without changing the existing application.