---
title: EarlyBird
description: A morning productivity app where you compete with friends.
order: 5
image: ./images/earlybird.jpg
imageAlt: A blue bird singing on a branch in front of the rising sun
dates: October 2025 – Present
stack: [SwiftUI, TypeScript, Express, MongoDB, GCP, APNs]
---

## Gamify the Morning

I built EarlyBird as an iOS productivity app that turns getting your morning started into a game with friends. Users set tasks at night and must complete them the next morning to earn points, compete with friends, and keep their streak going.

## How I built it

I built the frontend in SwiftUI. I created a friend and global leaderboards so people can see how they compare, along with infinite scrolling, private profiles. Follow requests, and reminders sent as push notifications through APNs.

I developed a REST API with more than 25 endpoints in TypeScript and Express, with Auth0 JWT authentication. I wrote MongoDB aggregation pipelines to organize complex query data including the leaderboards and combing data for multi-collection feeds. Using App Engine's geolocation headers I made streaks follow each user's time zone and prevent cheating through changing system time.
