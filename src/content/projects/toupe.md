---
title: Toupé
description: An app for putting loans and freelance work between people in writing.
order: 7
image: ./images/toupe.png
imageAlt: Toupé logo, with a toucan as the letter e
imageFit: logo
imageBackground: "#18273C"
dates: November 2026
stack: [React Native, Expo Router, TypeScript, Convex, Dwolla, Plaid, Astro]
---

## About Toupé

[Toupé](https://toupe.us) helps two people agree on a loan or a freelance job and keep track of it. They can find each other in a marketplace, talk through the terms, sign the same version and follow the payments. My team started it at a hackathon in November 2026. It’s a demo, so no real money moves.

## What I did

I built the payments side. I integrated Dwolla’s sandbox for test transfers and Plaid for linking a test bank account, on the web and in the mobile app. Webhooks keep each payment’s status up to date.

I also replaced a job that read every agreement once a minute, which used most of the app’s database bandwidth. Each agreement now schedules its own next deadline, such as a reminder or an automatic payment.

I set up the Cloudflare deployments and sign-in emails too, and made sure a signed proposal is withdrawn before anyone can revise it.
