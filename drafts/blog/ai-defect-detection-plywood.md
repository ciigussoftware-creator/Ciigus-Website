---
title: "How AI defect detection works in a plywood factory"
description: "How a camera and a trained computer vision model can check plywood sheets for cracks, knots and holes, and what a factory needs to get started."
status: draft
publish: false
author: Ciigus Software
date: ""
slug: ai-defect-detection-plywood
---

<!--
DRAFT FOR REVIEW. Not published, not routed and not in the sitemap.
- No accuracy figures, speeds, savings or other results are given on purpose.
  Add real figures from the Ciigus project only if they are measured and
  approved for publication.
- Statements about Ciigus come from src/data/content.js (the AI & Computer
  Vision service and the "AI Plywood Sheet Defect Detection" project).
  Statements marked [general] describe how computer vision inspection
  usually works: check them against the actual system before publishing.
-->

# How AI defect detection works in a plywood factory

**Short answer:** a camera photographs each plywood sheet as it passes, and a
computer vision model trained on images of your own sheets marks surface
defects such as cracks, knots and holes. Sheets with defects are flagged for a
person to check, so quality control no longer depends on inspecting every
sheet by eye.

## Why inspect plywood with AI?

Checking sheets by hand is slow, tiring work, and two inspectors can judge the
same sheet differently. [general] A computer vision system applies the same
check to every sheet and keeps a record of what it found.

## How does it work?

### 1. Capturing images on the line

A camera is mounted above the production line or inspection table, with
steady lighting so every sheet is photographed the same way. [general]

### 2. Training the model on your sheets

The model learns from labelled images of real sheets from your factory: good
sheets, and sheets showing each defect you care about. Each model Ciigus
builds is trained on your own images, so it recognises your products, not a
demo set.

### 3. Finding defects

For each new sheet, the model marks where it sees a defect and what kind it
is, for example a crack, a knot or a hole. [general]

### 4. Acting on the result

Flagged sheets can be set aside for a person to review, and the results can
be logged for quality reports. [general] Exactly what happens to a flagged
sheet is decided with the factory.

## What does a factory need to get started?

- **Sample images** of good sheets and of each defect type. [general]
- **Clear defect definitions:** which defects matter, and when a sheet should
  be rejected. [general]
- **A place for the camera** with consistent lighting. [general]
- **Someone on site** who can review flagged sheets while the system is being
  tuned. [general]

## What are the limits?

The model can only recognise defects it has seen examples of, so new defect
types or changes in lighting or materials may need more training images.
[general] It supports inspectors rather than removing the need for them.
[general]

## Have we built this before?

Yes. Ciigus delivered an AI Plywood Sheet Defect Detection system: a computer
vision system that inspects plywood sheets and detects surface defects such
as cracks, knots and holes, helping quality control. Our other computer
vision work includes vaccine certificate verification, tea clone
identification from leaf images, and cream bottle side identification on a
production line.

## Next step

See [AI & Computer Vision](/services/ai-computer-vision) and our
[software for timber and plywood businesses](/services/timber-plywood), or
[tell us about your line](/contact?service=AI%20%26%20Computer%20Vision).
