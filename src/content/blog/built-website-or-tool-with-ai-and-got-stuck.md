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
updatedDate: "2026-12-08"
---

Lovable, Bolt, v0, Replit, and ChatGPT make it easy to get 80% of a website, calculator, client portal, or booking tool working in an afternoon. Then you get stuck around 90%. You try to fix a form, a payment link, a login, or a mobile layout, and that change breaks something that worked 10 minutes ago.

Before you throw the project away or spend another weekend sending prompts at the same bug, run through this checklist. You can often fix marketing-site issues yourself with 4 simple checks, while 5 clear technical signs mean handing the project to an engineer will save you weeks.

## 4 things you can safely check and fix yourself

If your project is mostly a marketing site or a simple tool, start with these 4 checks before you bring anyone in.

- **Stop stacking 5 changes into 1 prompt.** Large prompts give the AI builder too many places to introduce bugs at once. If your tool has version history, revert to the last working version. Then ask for 1 small change at a time, and test the site after each change before you ask for the next one.
- **Test the site as a real visitor.** Open your site in an incognito window on your phone, not just inside the builder preview on your laptop. Click through the main flow from start to finish and write down the exact step where it breaks. Knowing the exact step makes the bug much easier to fix, or to explain if you ask someone for help later.
- **Check whether Google and ChatGPT can read the site.** AI-built sites often have default page titles like Vite App or My App, and blank initial HTML that search engines can't read well. You can run your URL through my free [website check tool](/tools/site-check/) to see what Google and ChatGPT actually load when they visit your page.
- **Replace broken custom features with a standard tool.** If an AI-built booking calendar, form, or checkout keeps breaking, check if a standard tool can replace that part in 15 minutes. Using Cal.com, Calendly, a Stripe Payment Link, or a Tally form is usually faster and more reliable than debugging custom code for a standard workflow.

## 5 signs it's time to hand it to an engineer <!-- heading-id: 5-signs-it-is-time-to-hand-it-to-an-engineer -->

If those 4 checks don't clear the issue, look for these 5 signs. Any one of them is a good reason to stop prompting and hand the code to an engineer.

- **Every fix breaks an unrelated screen.** When fixing a button on one page breaks a layout or form somewhere else, the underlying code has gotten tangled. More prompts usually add more patches instead of fixing the cause.
- **Your app handles customer logins, accounts, or private data.** Open database permissions or mixed user sessions aren't safe to guess on. If customers log in or enter private information, you need someone who can verify the security rules in the code and database.
- **Payments or subscriptions behave inconsistently.** Double charges, failed access unlocks, or orders that disappear when a user refreshes the page are hard to solve through trial-and-error prompts. Money and customer access need reliable logic behind them.
- **Emails, forms, or webhooks fail silently.** The screen says Sent, but nothing arrives in your inbox or connected tool. Most of the time, the cause is DNS records, spam filters, or missing keys, and the AI builder doesn't have access to those external settings.
- **Deploying to your real domain or connecting external tools stalls.** Getting stuck on environment variables, DNS settings, and API keys can waste days if you're guessing. An engineer can usually configure those pieces directly and verify that everything connects.

## You rarely need to rebuild from scratch

Getting stuck at 90% isn't wasted time. A working prototype shows an engineer the exact screens, fields, and behavior you want, which cuts out weeks of guessing.

In most cases, an engineer can audit what you already built, secure the authentication, data, payments, and forms, fix the root bugs, and get the site onto your real domain.

I help founders and business owners do this at fixed prices through my [App Rescue](/app-rescue/) page. If you have an AI-built site or tool that's stuck, send me your URL and a quick note on what is breaking through my [contact page](/contact/). I'll take a look and tell you honestly whether your project needs a DIY fix, a targeted rescue, or an off-the-shelf tool instead.
