---
title: Corn Cobbler
tagline: 30 lb combat robot · 4th place at RoboBrawl
summary: A 30 lb combat robot with an AR500 steel vertical spinner, fully designed and partly manufactured by the Iowa State Combat Robotics Club. Placed 4th at RoboBrawl at UIUC in spring 2026.
order: 1
status: complete
category: Combat Robotics · ISU Combat Robotics Club
date: Spring 2026
role: Combat Robotics Lead, Iowa State Combat Robotics Club
cover: /media/corn-cobbler/hero.webp
coverAlt: CAD render of Corn Cobbler, a 30 lb combat robot with an aluminum chassis, a center-mounted weapon, and four forks at the front
coverFit: contain
heroVideo: /media/corn-cobbler/orbit.mp4
heroPoster: /media/corn-cobbler/orbit-poster.webp
tools: [Fusion 360, SolidWorks, FEA, CNC mill, Water jet, CNC lathe, 3D printing, Carbon fiber]
stats:
  - { label: Weight class, value: 30 lb }
  - { label: Weapon, value: AR500 vertical spinner }
  - { label: RoboBrawl at UIUC, value: 4th place }
problem: Design and build a competitive 30 lb robot as a club, making as many parts as we could ourselves on the CNC mill and water jet.
contribution:
  heading: What I worked on.
  intro: I'm the Combat Robotics Lead for the Iowa State Combat Robotics Club. On Corn Cobbler, my biggest contribution was the weapon uprights.
  points:
    - "Did much of the work redesigning the weapon uprights to a curved profile that carries the weapon about 40% further out while cutting upright mass by 10%."
    - "Ran the original and redesigned uprights through the same Fusion 360 static stress study (see the FEA section below)."
    - "Worked with the club to manufacture parts in-house on the CNC mill and water jet."
  stats:
    - { label: Weapon radius after the upright redesign, value: "+40%" }
    - { label: Upright mass, value: "−10%" }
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
  - { name: Weapon, detail: "Vertical spinner made of AR500 steel." }
  - { name: Weapon uprights, detail: "Redesigned to a curved profile that extends the weapon radius 40% while cutting upright mass 10%, checked with FEA." }
  - { name: Carbon fiber top shell, detail: "Weight-optimized shell designed in Fusion; I found and worked with the manufacturer and supplier." }
  - { name: Machined components, detail: "Custom parts made on the CNC mill, water jet, and lathe, with 3D-printed fixtures and jigs for repeatable machining." }
  - { name: Drive system, detail: "PLACEHOLDER: motors, gearing, and wheels." }
  - { name: Electronics, detail: "ESCs, LiPo batteries, and motors, maintained between matches to keep the robot competition-ready." }
---

## Results

Corn Cobbler placed 4th at RoboBrawl at the University of Illinois Urbana-Champaign in spring 2026. PLACEHOLDER: record, best match, and anything that broke.

## What I learned

Design systems with redundancy. In competition, things happen that you can't plan for, so every system needs room to absorb the unexpected, and the way systems interact needs to hold up when one of them takes damage. Building in that margin makes the whole robot more robust. PLACEHOLDER: add any other lessons you carried into the 1 lb robot.
