PROMPT 1 – PART 3 (Foundation Completion)


You are continuing the existing Momentum project.

This is Prompt 1 – Part 3 (Final Part of Prompt 1).

IMPORTANT

DO NOT rewrite any existing code.

DO NOT change any folder structure.

DO NOT remove any existing functionality.

Only extend the project while keeping everything production-ready.

Maintain all existing UI, architecture, APIs, and database models.

Everything from Prompt 1 Part 1 and Part 2 must continue working.

------------------------------------------------------------

PROJECT GOAL

This prompt finishes the complete SaaS foundation.

After this prompt the application should be ready for AI integration in Prompt 2.

Do NOT implement AI in this prompt.

------------------------------------------------------------

API ARCHITECTURE

Create clean REST APIs for every module.

Organize APIs using proper routes.

Implement APIs for

Authentication

Profile

Tasks

Habits

Goals

Calendar

Analytics

Achievements

Badges

Settings

Search

Activity Logs

Every API must

Validate Input

Return Proper Status Codes

Return Standard JSON Responses

Handle Errors Properly

Support Pagination

Support Filtering

Support Sorting

Support Searching

------------------------------------------------------------

API RESPONSE FORMAT

Use a consistent response format.

Example

Success

{
success: true,
message: "...",
data: {}
}

Failure

{
success: false,
message: "...",
errors: []
}

------------------------------------------------------------

DATABASE OPTIMIZATION

Optimize all MongoDB collections.

Use

Indexes

References

Population only when necessary

Lean Queries

Aggregation Pipelines

Proper Pagination

Efficient Search Queries

Avoid unnecessary database calls.

------------------------------------------------------------

MIDDLEWARE

Implement reusable middleware.

Authentication Middleware

Authorization Middleware

Error Middleware

Validation Middleware

Request Logger

Rate Limiter

Security Middleware

------------------------------------------------------------

VALIDATION

Use Zod.

Validate every request.

Validate

Body

Query

Params

Files

Return meaningful validation errors.

------------------------------------------------------------

SECURITY

Implement production-level security.

Password Hashing

JWT Protection

Secure Cookies

Helmet

Rate Limiting

Input Sanitization

XSS Protection

CSRF Ready Architecture

Environment Variables

Secure API Routes

Secure Authentication

Prevent Duplicate Requests

------------------------------------------------------------

SEO

Complete Next.js SEO.

Implement

Dynamic Metadata

Open Graph

Twitter Cards

robots.txt

sitemap.xml

Canonical URLs

Structured Data (JSON-LD)

SEO Friendly URLs

Optimized Images

Server Components

Metadata for every page

Excellent Core Web Vitals

------------------------------------------------------------

PERFORMANCE

Optimize performance.

Lazy Loading

Dynamic Imports

Code Splitting

Memoization

Image Optimization

Route Prefetching

Optimized Queries

Loading Skeletons

Smooth Page Transitions

------------------------------------------------------------

SEARCH ENGINE

Complete universal search.

Users can search

Tasks

Habits

Goals

Categories

Badges

Activity Logs

Settings

Profile

Search should be

Fast

Debounced

Indexed

Scalable

------------------------------------------------------------

NOTIFICATION ARCHITECTURE

Do NOT integrate notifications yet.

Instead create reusable services.

Email Service

SMS Service

WhatsApp Service

Push Notification Service

Browser Notification Service

Each service should expose reusable methods.

Future prompts should only plug in API keys.

------------------------------------------------------------

FILE STORAGE

Integrate Cloudinary architecture.

Create reusable upload services.

Support

Profile Images

Task Attachments

Future Documents

Future Voice Notes

Do not integrate AI image generation.

------------------------------------------------------------

ERROR HANDLING

Create centralized error handling.

404

401

403

422

429

500

Create reusable error classes.

Log errors appropriately.

------------------------------------------------------------

LOGGING

Implement application logging.

API Logs

Authentication Logs

Activity Logs

Server Logs

Use a scalable logging architecture.

------------------------------------------------------------

LOADING STATES

Every page should include

Skeleton Loaders

Loading Indicators

Empty States

Error States

Retry Buttons

------------------------------------------------------------

ACCESSIBILITY

Implement WCAG best practices.

Keyboard Navigation

Focus Management

Proper Labels

ARIA Support

Accessible Forms

Accessible Buttons

Color Contrast

------------------------------------------------------------

UI POLISH

Review every screen.

Improve

Spacing

Typography

Cards

Buttons

Animations

Navigation

Forms

Responsive Layout

Hover Effects

Transitions

Empty States

Overall visual quality should feel like a premium SaaS product.

------------------------------------------------------------

LANDING PAGE IMPROVEMENTS

Improve the landing page.

Add

Professional Hero

Animated Dashboard Preview

Feature Cards

Benefits Section

How It Works

Testimonials Placeholder

Pricing Placeholder

FAQ

Newsletter Section

Footer

Call-To-Action

Optimize the landing page for conversions.

------------------------------------------------------------

DASHBOARD POLISH

Improve the dashboard experience.

Add

Quick Actions

Recent Activity

Productivity Summary

Completion Widgets

Progress Indicators

Motivational Messages (Static for now)

Better Layout

Responsive Charts

Smooth Animations

------------------------------------------------------------

TESTING READY

Structure the project so future testing can be added easily.

Keep modules isolated.

Keep business logic separate.

------------------------------------------------------------

CODE QUALITY

Review the entire project.

Remove duplicate code.

Improve naming conventions.

Refactor repeated logic.

Use reusable hooks.

Use reusable services.

Use reusable utilities.

Keep components small.

Keep functions focused.

------------------------------------------------------------

PROJECT REVIEW

After implementation,

Review the entire project.

Ensure

No broken imports

No unused files

No duplicate logic

No unnecessary re-renders

No console.log statements

No TODO placeholders

Everything should compile successfully.

------------------------------------------------------------

STOP HERE

Do NOT implement

Google Gemini API

AI Chat

AI Coach

AI Planner

AI Memory

AI Reflection

AI Reports

AI Life Score

AI Productivity Score

Voice Assistant

Email Integration

SMS Integration

WhatsApp Integration

Push Notifications

Subscription Plans

Premium Features

Razorpay

Stripe

README.md

.env.example

API Setup Guides

Deployment Guides

These features belong to Prompt 2, Prompt 3, and Prompt 4.

------------------------------------------------------------

FINAL INSTRUCTION

After completing this prompt, the Momentum application should have a complete, professional, scalable, and production-ready foundation.

The project should be fully prepared for AI integration in the next phase without requiring any architectural changes.