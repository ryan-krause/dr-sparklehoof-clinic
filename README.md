# Dr. Sparklehoof's Animal Clinic 🦄🩺

![Dr. Sparklehoof's Animal Clinic — Full Exam Room Overview](docs/screenshots/clinic-overview.png)

> **A maker experiment:** Exploring what it takes to build and ship a real, offline, touch-first **iPad app** from scratch using AI-assisted development.

---

## The Aspiration

This project started with a simple goal: try creating a real app for an **iPad**—not a toy form or static prototype, but something tactile, responsive, and fun enough to actually hand to a kid.

A zero-text animal clinic game turned out to be the ideal stress test. It pushed every part of tablet interaction at once: dragging tools across the screen, press-and-hold physics, responsive 4:3 layout, instant audio feedback, and packaging a web-built game cleanly into a native iPadOS shell.

---

## Inside the App

The clinic is designed around **zero-text, in-world interaction**. Early prototypes had top bars, bottom menus, and dress-up popups; over rapid visual iterations, almost every menu button was replaced with a physical prop inside the room:

- **Visual Checkup HUD (Top Left):** Displays the patient's needed tools using live miniature renders of the exact tools in the room—so kids match pictures 1:1 without reading a word.
- **Slide-Out Supply Cabinet & Toy Box (Left):** Four color-coded drawers hold treatment tools and auto-close when a tool is picked up. The beach-ball chest on top launches oversized bouncing toys with custom silly sounds.
- **Dr. Sparklehoof (Center Left):** A unicorn doctor with stretchy arms that follow dragged tools. Her hat, glasses, and coat color change by tapping them directly; her pocket thermometer, stethoscope, and heart comfort pin are all live interactive props.
- **Vitals Headwall & Probes (Top Right):** A wooden clinical console with live ECG, SpO₂, temperature, and blood-pressure readouts, plus six dangling probes and a squeezable BP bulb with draped wires and hoses.
- **Interactive X-Ray & Floor Props (Right):** Clicking the wall X-ray viewer opens a draggable scanner paddle with hidden tummy surprises and a camera shutter that clips newly snapped films onto the wall. Below it sit a rainbow height chart, digital weigh scale, and a press-and-hold helium balloon tank that pops if over-inflated.
- **Countertop & Waiting Room:** Gloves, lollipops, magic shot vial, flavored medicine bottles, and a refolding blanket line the counter; dressed animal patients wait in background chairs and walk up when the ceiling brass bell is swung.

---

## High-Level Architecture & iPad Takeaways

- **Web Core, Native iPad Shell:** The entire clinic—2D vector graphics, physics, drag-and-drop tools, and synthesized Web Audio sound effects—runs with zero external dependencies or asset files. A lightweight native Swift wrapper hosts the game completely offline inside a full-screen iPadOS web view.
- **Single Source of Truth:** The Xcode project automatically syncs the web source directly into the app bundle on every build, keeping browser iteration fast while deploying the exact same code to the iPad.
- **Designing for Real Tablet Ergonomics:** Moving from desktop to iPad required locking landscape full-screen, deferring system edge gestures, disabling browser scroll/zoom/callouts, and pulling interactive fixtures inward away from the screen bezels and bottom home indicator so every drag feels natural on a 4:3 touchscreen.
- **AI-Assisted Iteration:** Rapid visual feedback loops—testing on screen, spotting layout conflicts, and turning abstract UI controls into playful props—made it practical to take an idea from a blank slate to a polished, working iPad app in a fraction of the usual time.
