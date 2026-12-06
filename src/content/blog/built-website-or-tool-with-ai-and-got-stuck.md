---
title: "Built a website or tool with AI and got stuck? What to check first"
seoTitle: "Stuck on an AI-Built Website or Tool? What to Check First"
description: "A plain-English guide for small-business owners and freelancers who built a site, booking tool, or app with Lovable, Bolt, v0, or ChatGPT and hit the 90% wall."
pubDate: "2026-12-06T08:30:00-03:00"
tags:
  - ai
  - app rescue
  - websites
  - small business
ctaVariant: appRescue
---

Tools like Lovable, Bolt, v0, Replit, and ChatGPT make it surprisingly easy for a business owner or freelancer to get 80% of a website, calculator, client portal, or booking tool working in an afternoon.

Then the 90% wall hits. You ask the AI to fix one small thing—a contact form, a payment link, a login screen, or a mobile layout—and it quietly breaks something that worked ten minutes ago. After two hours of prompting in circles, you are not sure whether to keep trying, start over, or ask an engineer for help.

Before you throw away what you built or sink another weekend into prompt loops, walk through this plain checklist.

## 4 things you can safely check and fix yourself

If your project is mostly a marketing site, landing page, or simple calculator, try these checks first:

### 1. Stop stacking 5 changes into one prompt

AI builders get tangled when one message asks them to "fix the mobile menu, change the colors, connect the form, and update pricing." Revert to the last working version if your tool supports history, and ask for **one small change at a time**, testing it in the browser before moving on.

### 2. Test as a real visitor in an incognito window

AI preview panes often stay logged in as you or keep cached test data. Open your published URL in a private browser window on your phone and walk through the exact steps a customer takes—from clicking a button to submitting the form. Write down the exact step where it stops working.

### 3. Check whether Google and ChatGPT can actually see your site

Many AI-generated sites ship with placeholder titles (`Vite App`, `My App`), blank descriptions, or empty initial HTML until JavaScript finishes loading. Run your published URL through the free [Google and ChatGPT website check](/tools/site-check/) to see if search engines can read your headline and text at all.

### 4. Check whether a standard tool can replace the stuck piece

If your custom AI-built booking calendar or payment checkout keeps breaking, you do not have to keep prompting it. Embedding a standard Cal.com, Calendly, Stripe Payment Link, or Tally form into your AI-built site often fixes the whole headache in fifteen minutes with far less risk.

## 5 signs it is time to hand it to an engineer

Keep prompting on copy and layout changes, but stop and get technical help if you hit any of these five walls:

1. **Every fix breaks an unrelated screen:** That usually means the underlying code structure got tangled, and more prompts will keep shuffling the bug around instead of solving the root cause.
2. **Customer logins, accounts, or private data are involved:** AI tools frequently leave database permissions open or mix up user sessions. That is not a safe area to guess on once real customer data enters the app.
3. **Payments or subscriptions behave inconsistently:** Charging a customer twice, failing to unlock access after a Stripe payment, or losing orders when someone refreshes the page requires proper server-side checks.
4. **Emails, forms, or webhooks fail silently:** The form says "Sent!" on screen, yet nothing reaches your inbox or CRM because of domain settings, spam filters, or missing server keys.
5. **Deploying to your real domain or connecting external tools stalls:** Environment variables, DNS records, and API credentials are where non-technical builders lose days to tiny configuration mismatches.

## You rarely need to rebuild from scratch

Getting stuck at 90% does not mean your time was wasted. Having a working prototype—even a messy one—shows an engineer exactly what screens, fields, and behavior you want, which cuts out weeks of back-and-forth guessing.

In many cases, an engineer can audit what you already built, lock down the database, auth, payments, or form delivery, fix the root bugs, and get it onto your real domain without throwing away the whole project.

If you are stuck right now, you can see how I handle fixed-price fixes on my [App Rescue page](/app-rescue/), or send me a quick note with your URL and what is breaking through my [contact page](/contact/)—I will tell you honestly whether it is a small fix you can do yourself, a targeted rescue, or better replaced with a simpler off-the-shelf tool.
