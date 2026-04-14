# Grid Game

A multiplayer grid-based game — starting with the simplest possible foundation and iterating from there.

## Current state

- 8x8 grid, tap to toggle tiles on/off
- Dark UI, mobile-first, portrait orientation
- PWA — installable to home screen, fullscreen display

## Tech stack

- Vite + React + Tailwind CSS
- PWA (manifest.json + service worker)
- Supabase for real-time multiplayer (planned)

## Getting started

```bash
npm install
npm run dev
```

## File structure

```
src/
  App.jsx              — layout shell
  components/
    Grid.jsx           — grid rendering + tap interaction
public/
  manifest.json        — PWA manifest
  sw.js                — service worker
```
