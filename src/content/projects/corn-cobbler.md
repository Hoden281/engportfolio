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
coverAlt: CAD render of Corn Cobbler, a 30 lb combat robot with an aluminum chassis, a center-mounted weapon, and four forks at the front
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
# FEA of the weapon upright redesign. Every value comes from the Fusion 360 studies
# Factor of safety = 275 MPa yield (Fusion 6061) / peak von Mises.
# (screenshots in raw-media/corn-cobbler/, cut out to public/media/corn-cobbler/fea-*.webp).
fea:
  heading: Built to take the hit.
  intro: The redesign moves the weapon about 40% further out, so it reaches opponents from farther away. I ran both uprights through the same static stress study in Fusion 360 to check what that extra reach costs.
  load: 60 kN
  loadCase: Downward on the weapon shaft hole. The weapon strikes up into opponents, so the uprights take the reaction force.
  material: 6061 aluminum (yield 275 MPa)
  setup: Fusion 360 static stress · same load and constraints on both designs
  designs:
    - label: Original
      image: /media/corn-cobbler/fea-original.webp
      # Fusion legend was in psi: 4.374 to 5,894.994 psi
      legend: { unit: MPa, min: 0.03, max: 40.6 }
      stats:
        - { label: Peak von Mises stress, value: 40.6 MPa }
        - { label: Min factor of safety (target ≥ 1.5), value: "6.8" }
        - { label: Weapon reach, value: Baseline }
        - { label: Upright mass, value: Baseline }
    - label: Redesign
      image: /media/corn-cobbler/fea-redesign.webp
      legend: { unit: MPa, min: 0.16, max: 60.5 }
      stats:
        - { label: Peak von Mises stress, value: 60.5 MPa }
        - { label: Min factor of safety (target ≥ 1.5), value: "4.5" }
        - { label: Weapon reach, value: "+40%" }
        - { label: Upright mass, value: "−10%" }
  takeaway: "The longer upright moves the peak stress from the bore to the fillet beneath it, rising from 40.6 to 60.5 MPa under the same 60 kN hit. That still leaves a factor of safety of 4.5, three times the 1.5 we designed to."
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
