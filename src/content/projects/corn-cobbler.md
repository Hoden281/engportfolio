---
title: Corn Cobbler
tagline: 30 lb combat robot · 4th place at RoboBrawl
summary: A 30 lb combat robot built by the Iowa State Combat Robotics Club, with FEA-optimized weapon arms and a carbon fiber top shell. Placed 4th at RoboBrawl at UIUC in spring 2026.
order: 1
status: complete
category: Combat Robotics · ISU Combat Robotics Club
date: Spring 2026
role: Manufacturing Lead, Iowa State Combat Robotics Club
cover: /media/corn-cobbler/hero.webp
coverAlt: CAD render of Corn Cobbler, a 30 lb combat robot with two long weapon arms at the front, an aluminum frame, and exposed drive wheels
coverFit: contain
heroVideo: /media/corn-cobbler/orbit.mp4
heroPoster: /media/corn-cobbler/orbit-poster.webp
tools: [Fusion 360, SolidWorks, FEA, CNC mill, CNC lathe, 3D printing, Carbon fiber]
stats:
  - { label: Weapon radius after FEA redesign, value: "+40%" }
  - { label: Lever arm mass, value: "−10%" }
  - { label: Weight class, value: 30 lb }
  - { label: RoboBrawl at UIUC, value: 4th place }
problem: PLACEHOLDER. What did the robot need to do, and what constraints did you work within (weight limit, budget, rules, manufacturing methods)?
# FEA of the weapon arm redesign. Every value comes from the Fusion 360 studies.
# Frames: public/media/corn-cobbler/fea-original/ and fea-redesign/ (rest → peak load).
fea:
  heading: Built to take the hit.
  intro: "Using FEA, I redesigned the weapon arms to reach 40% further while weighing 10% less. PLACEHOLDER: one sentence on what the original arm's results showed."
  loadCase: "PLACEHOLDER: force, where it acts, and why that value"
  material: "PLACEHOLDER: arm material"
  setup: "Fusion 360 static stress · PLACEHOLDER: constraints and mesh size"
  deformationScale: "PLACEHOLDER: deformation scale, e.g. shown at 20×"
  designs:
    - label: Original arm
      stats:
        - { label: Max von Mises stress, value: PLACEHOLDER }
        - { label: Min factor of safety, value: PLACEHOLDER }
        - { label: Max displacement, value: PLACEHOLDER }
        - { label: Arm mass, value: PLACEHOLDER }
        - { label: Weapon radius, value: PLACEHOLDER }
    - label: Redesign
      stats:
        - { label: Max von Mises stress, value: PLACEHOLDER }
        - { label: Min factor of safety, value: PLACEHOLDER }
        - { label: Max displacement, value: PLACEHOLDER }
        - { label: Arm mass, value: PLACEHOLDER (−10%) }
        - { label: Weapon radius, value: PLACEHOLDER (+40%) }
  takeaway: "PLACEHOLDER: what changed in the geometry and why it works (e.g. where material was removed, what moved the stress)."
parts:
  - { name: Weapon lever arms, detail: "Redesigned using FEA to extend weapon radius 40% while cutting arm mass 10%. PLACEHOLDER: weapon type and material." }
  - { name: Carbon fiber top shell, detail: "Weight-optimized shell designed in Fusion; I found and worked with the manufacturer and supplier." }
  - { name: Machined components, detail: "Custom parts made on the CNC mill and lathe, with 3D-printed fixtures and jigs for repeatable machining." }
  - { name: Drive system, detail: "PLACEHOLDER: motors, gearing, and wheels." }
  - { name: Electronics, detail: "ESCs, LiPo batteries, and motors, maintained between matches to keep the robot competition-ready." }
---

## Results

Corn Cobbler placed 4th at RoboBrawl at the University of Illinois Urbana-Champaign in spring 2026. PLACEHOLDER: record, best match, and anything that broke.

## What I learned

PLACEHOLDER. Two or three specific lessons, ideally ones you carried into the 1 lb robot.
