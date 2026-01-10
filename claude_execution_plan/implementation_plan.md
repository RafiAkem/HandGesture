# Implementation Plan - Hand Gesture Particle Interaction

## Goal
Create a web-based interactive experience where users can control a Three.js particle system using hand gestures tracked by MediaPipe. The system will detect both hands and use their positions to influence the movement and behavior of visual particles in real-time.

## User Review Required
> [!NOTE]
> Switched to **React + Vite** based on recommendation.
> **Why?** Allows use of [`@react-three/fiber`](https://github.com/pmndrs/react-three-fiber) (R3F) for declarative 3D scenes and easier UI state management.

## Proposed Changes
### Project Setup
#### [NEW] [package.json](file:///e:/Projects/HandGesture/package.json)
- Initialize Vite project (React template).
- Dependencies: `three`, `@react-three/fiber`, `@react-three/drei`, `@mediapipe/tasks-vision`.

### Core Logic
#### [NEW] [src/App.jsx](file:///e:/Projects/HandGesture/src/App.jsx)
- Root component.
- Canvas overlay for simple UI (e.g., "Loading Hand Tracking...").

#### [NEW] [src/components/Scene.jsx](file:///e:/Projects/HandGesture/src/components/Scene.jsx)
- The 3D Canvas entry point.
- Physics loop via `useFrame`.

#### [NEW] [src/components/Particles.jsx](file:///e:/Projects/HandGesture/src/components/Particles.jsx)
- R3F component rendering `<points>`.
- Custom ShaderMaterial for particle rendering.
- Updates uniforms/attributes based on hand positions.
- **New Feature**: "Time Freeze". If gesture (e.g., open palm/peace sign) is detected, set `timeScale` or velocity to 0.

#### [NEW] [src/components/FloatingText.jsx](file:///e:/Projects/HandGesture/src/components/FloatingText.jsx)
- Renders 3D Text (using `@react-three/drei/Text`) or HTML Overlay.
- Positions text at specific finger tips (e.g., Index Finger Tip).
- Text content is customizable via global state.

#### [NEW] [src/components/UI.jsx](file:///e:/Projects/HandGesture/src/components/UI.jsx)
- Dashboard for customization.
- Input fields to set "Finger Words" (e.g., "Hello", "World").
- Toggle for debug view.

#### [NEW] [src/hooks/useHandTracking.js](file:///e:/Projects/HandGesture/src/hooks/useHandTracking.js)
- Custom React Hook.
- Initializes MediaPipe `HandLandmarker`.
- Exposes current hand positions (normalized) to be used by the global state or passed to components.
- **Update**: Detect specific gestures ("Peace", "Open Palm", "Fist") and export flags `isFrozen`, `fingersUp`.

## Verification Plan
### Automated Tests
- `npm run dev` to launch.

### Manual Verification
- Verify R3F Canvas renders.
- Verify Hand Tracking initializes.
- **Interaction Test**: Move hands, check if particles swarm/repel towards cursor proxies.
- **Freeze Test**: Show "Peace" sign, verify particles stop moving.
- **Text Test**: Raise index finger, verify custom word follows the tip.
