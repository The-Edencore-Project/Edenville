# PHASE 2.5 — CITIZEN V1
## The Ghost In The Town

Version: 0.02

Status: Approved

Lead Developer: DeepSeek

Creative Direction: Dola

Architecture Review: Mico

Project Director: Dan

---

# Purpose

Edenville cannot become a living town until at least one living citizen exists.

This phase establishes the first true resident of Edenville and marks the transition from a visual prototype to an active simulation.

The goal is not complexity.

The goal is proof of life.

---

# Philosophy

Before:

```text
Town Scenery
+
Stories
```

After:

```text
Town Scenery
+
Citizen
+
Routine
```

For the first time, something in Edenville will act independently of the player.

A citizen will wake up, move through the town, perform tasks, and return home.

This is the first step toward a persistent living simulation.

---

# Citizen 001

## Arthur The Baker

Arthur becomes the founding resident of Edenville.

Role:

- Baker
- Community figure
- Gateway to future stories
- First simulation test subject

Arthur is not the hero.

Arthur is proof that the town is alive.

---

# Minimum Success Criteria

Arthur must:

✅ Exist visually

✅ Be visible on-screen

✅ Follow a routine

✅ Change location throughout the day

✅ React to time

✅ Be interactable

✅ Create the illusion of independent life

---

# Arthur Day Cycle

## 07:00

Wake Up

State:

```text
HOME
```

Actions:

```text
Wake
Prepare for work
Leave house
```

---

## 07:30

Walk To Bakery

State:

```text
COMMUTING
```

Actions:

```text
Walk along street
Move toward bakery
```

Visual:

```text
Small silhouette visible
```

---

## 08:00

Open Bakery

State:

```text
WORKING
```

Actions:

```text
Arrive at bakery
Door unlocks
Bakery light glows
```

Visual:

```text
Bakery becomes active
```

---

## 17:00

Close Bakery

State:

```text
COMMUTING_HOME
```

Actions:

```text
Lock bakery
Leave work
Walk home
```

---

## 18:00

Arrive Home

State:

```text
HOME
```

Actions:

```text
Remain indoors
Rest
```

---

## 22:00

Sleep

State:

```text
SLEEPING
```

Actions:

```text
Inactive
Day completed
```

---

# Citizen State Machine

Arthur shall operate using a simple symbolic state machine.

```text
SLEEPING
    ↓
WAKE
    ↓
COMMUTING
    ↓
WORKING
    ↓
COMMUTING_HOME
    ↓
HOME
    ↓
SLEEPING
```

No AI required.

No neural network required.

Simple predictable behaviour is sufficient.

---

# Visual Requirements

Arthur should be represented as:

```text
Tiny silhouette
```

Design goals:

- Minimal
- Readable
- Low resource usage
- Easily replaceable later

Arthur must remain visible even when zoomed out.

High-resolution sprites are not required.

---

# Interaction V1

Player can tap Arthur.

Arthur responds with simple dialogue.

Examples:

```text
"Morning."

"Fresh bread today."

"Weather looks good."

"Busy day ahead."
```

Dialogue can be random.

No memory system required yet.

---

# Bakery Logic

Before Arthur arrives:

```text
Door locked
```

After Arthur arrives:

```text
Door unlocked
```

Visual changes:

```text
Glow increases
Bakery appears active
```

This is the first environmental reaction to citizen behaviour.

---

# First Memory Seed

Not full memory.

Only a foundation.

Track:

```text
Player visited bakery
```

Examples:

```text
Bakery visited today

Arthur tapped today

Bakery visited before opening
```

This data may become useful for future Edenflow integration.

---

# Technical Goals

DeepSeek Focus:

✅ Citizen object

✅ Schedule system

✅ Time system

✅ Position updates

✅ Tap interaction

✅ Bakery state changes

---

# Creative Goals

Dola Focus:

✅ Arthur personality

✅ Bakery atmosphere

✅ Dialogue flavour

✅ Connection to Rooftop Gardener

✅ Future story hooks

---

# Architecture Goals

Mico Focus:

✅ Avoid overbuilding

✅ Avoid premature AI systems

✅ Avoid unnecessary neural integration

✅ Prioritise visible proof of life

✅ Ensure scalability toward multiple citizens

---

# Explicit Non-Goals

The following are deferred:

❌ Traffic

❌ Emergency services

❌ Edenflow world reasoning

❌ Large citizen populations

❌ Economy simulation

❌ Relationships

❌ Multi-agent behaviour

❌ Edencell observation systems

❌ Advanced memory

These belong to later phases.

---

# Success Definition

Edenville passes Phase 2.5 when:

A visitor can open the town, watch Arthur wake up, walk to work, operate the bakery, return home, and go to sleep.

No explanation should be required.

The observer should simply think:

> "Oh. Somebody lives here."

---

# Completion Milestone

Upon completion:

```text
Repository Version:
0.02

Milestone:
Citizen V1 Complete

Status:
Living Town Prototype Achieved
```

---

"Arthur does not exist to run the bakery.

Arthur exists to prove that Edenville is alive."
