---
title: "How agencies review mobile app builds without TestFlight"
seoTitle: "Review Mobile App Builds Without TestFlight | Hanif Carroll"
description: "How design agencies and founders review real iOS and Android screens, motion, and pinned client feedback in a browser without TestFlight or APK installs."
pubDate: "2026-12-15T12:30:00-03:00"
audience: "agencies"
ctaVariant: "agencies"
tags:
  - agencies
  - mobile apps
  - client review
  - react native
---

Getting a busy client to install TestFlight, accept an Apple invite, log in with a test account, and click through seven screens just to check a wording change or a screen transition is painful. Half the time they put it off for a week, or they send back a vague email describing a screen you can't quite identify.

Figma prototypes don't fully solve it either. Once an app moves into React Native or Expo, real device typography, keyboard behavior, safe areas, and animations drift away from static design files.

## Why TestFlight slows down agency review rounds

TestFlight and Android APK installs are great for late-stage QA, but they create unnecessary friction during active design and copy review:

- **Setup overhead:** Every new stakeholder (the founder, the marketing lead, a compliance reviewer) needs an invite, an Apple ID or sideload permission, and test credentials.
- **Feedback scatter:** Clients take phone screenshots, mark them up in Messages or Slack, and send threads that separate the comment from the screen state.
- **Hard to compare flows:** Tapping through a live build hides how screens connect to each other, so reviewers miss edge states like empty lists, permission prompts, or error screens.

## Reviewing real screens on a browser flow map instead

To cut out that back-and-forth on mobile client builds, I built an interactive screen-map viewer that shows every screen of a real Expo app on one zoomable canvas in the browser. You can try the live showcase on [the Callout interactive screen map](https://demo-map.hanifcarroll.com/) and read the full breakdown in [the Callout Flows case study](/projects/callout-flows/).

Here is what changes during a client review round when you share a single browser link instead of a beta build:

- **Zero installs:** Your client opens one password-protected URL on desktop or mobile and sees real iOS and Android renders immediately.
- **Full user flows in context:** Screens sit connected in order, so reviewers can see the main path alongside empty states, loading states, and edge cases at a glance.
- **Motion and app icons side by side:** Short recorded motion clips play directly on the canvas next to real screen captures, and stakeholders can compare home-screen icon options in context.
- **Pinned comments on the exact pixel:** Instead of "the button on the third screen feels off," a reviewer clicks the exact element and leaves a pinned comment tied to that screen.

## When to use the screen map vs. TestFlight

Both tools have a clear job during a mobile project:

- **Use a browser screen map** for milestone reviews, copy sign-off, stakeholder feedback, empty and error states, icon picks, and verifying visual fidelity against Figma.
- **Use TestFlight and Play Console internal testing** once screens are approved and you want to test tactile gestures, push notifications, camera or Bluetooth hardware, and live payment sheets on physical devices.

Splitting visual sign-off from hardware QA keeps review cycles short and stops clients from stalling a build because they haven't set up TestFlight yet.

If your agency builds or sells mobile apps and wants smoother client reviews alongside senior React Native and Expo engineering, see [how I work with agencies](/for/agencies/) or reach out through [my contact page](/contact/?audience=agency).
