---
title: isomarket
description: Private prediction markets for groups, with play money.
order: 6
image: ./images/isomarket.png
imageAlt: isomarket logo
imageFit: logo
imageBackground: "#0D0E12"
dates: November 2026 – Present
stack:
  [
    React Native,
    Expo Router,
    NativeWind,
    TypeScript,
    Convex,
    Cloudflare Workers,
  ]
---

## About isomarket

[isomarket](https://isomarket.app) lets a group run its own prediction markets. Public platforms like Polymarket and Kalshi stick to questions that a large audience cares about. On isomarket, a group of friends or a class can trade on its own questions, like who wins an intramural game. Each group gets its own marketplace with its own members and its own play money, called IsoBucks.

I’m building it for ECON 385 at Emory.

## How I built it

One Expo Router codebase runs on iOS, Android and the web, with a Convex backend. The site deploys through Cloudflare Workers.

A small group doesn’t trade often enough to match buyers with sellers, so a market maker prices every trade. I implemented a [liquidity-sensitive pricing rule](https://www.cs.cmu.edu/~sandholm/liquidity-sensitive%20market%20maker.EC10.pdf) from a 2010 research paper. Prices move as people buy, and the most the house can lose on a question is capped.

Money is stored in whole cents, and every payment is a transfer between two accounts that adds up to zero. Owners, admins and participants each have their own permissions, and an admin can’t settle a question they hold shares in. More than 1,800 automated tests cover the pricing, trading and permissions.
