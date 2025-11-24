# Particle Physics Simulation

A p5.js project that simulates physics-based particles with gravity, collision detection, and interactive controls.

## Features

- Click and hold to create particles that fall with gravity
- Particles have mass, size, and collision detection
- Particles bounce off screen boundaries and each other
- Real-time adjustable physics parameters
- Visual collision circles showing particle interaction zones

## Controls

- Click and hold the mouse to continuously create particles
- Use the control panel in the top-right to adjust physics parameters:
  - Gravity: Controls the downward force
  - Bounce: Controls energy retention when particles hit boundaries
  - Friction: Controls air resistance
  - Mass: Controls the mass of all particles
  - Creation Interval: Controls how frequently particles are created when holding mouse
  - Max Particles: Controls the maximum number of particles allowed
  - Collision Overlap: Controls how particles separate when overlapping
  - Restitution: Controls bounciness of particle-to-particle collisions
  - Reset Particles: Clears all particles and starts fresh

## Physics System

- Gravity pulls particles downward
- Collision detection between particles
- Momentum transfer during collisions via impulse calculations
- Positional correction to prevent particle overlap
- Energy loss during bounces
- Mass affects collision behavior
- Equal-sized particles regardless of mass
- Particles colored according to their mass value
- Adjustable collision radius
- Adjustable impulse strength for collision response
- Spring-based repulsion with adjustable spring constant and damping
- Drawing modes: particle creation, wall creation, wall erasing, or chain creation
- Configurable wall thickness
- Configurable chain parameters (length, strength, damping)

## Setup

1. Open `index.html` in a web browser
2. Alternatively, serve the files using a local server to avoid potential CORS issues

## Requirements

- Modern web browser with JavaScript enabled
- p5.js library (loaded via CDN)

## Files

- `index.html`: Main HTML file with p5.js CDN links and styling
- `sketch.js`: Main JavaScript file containing particle physics simulation
- `.gitignore`: Specifies files to be ignored by git
- `README.md`: This file