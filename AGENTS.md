# Repository Guidelines

常に日本語で回答してください。

## Project Structure & Module Organization
Expo Router drives navigation. Primary screens live under `app/`, with `_layout.tsx` handling shared wrappers and `index.tsx` defining the landing view. Static assets (images, fonts) belong in `assets/images/`. The `app-example/` tree stays out of the bundler and provides component, hook, and script templates—copy patterns from there into `app/` when introducing new flows. Project-level configuration resides in `app.json` and `expo-env.d.ts`.

## Build, Test, and Development Commands
Install dependencies with `npm install` after pulling new code. `npm run start` launches the Expo dev server with QR pairing for devices or the web preview. Use `npm run android`, `npm run ios`, or `npm run web` for platform-specific bootstraps. Run `npm run lint` to check ESLint rules before opening a pull request. If the Expo cache gets corrupted, `npm run reset-project` rebuilds the `.expo` state.

## Coding Style & Naming Conventions
Write React Native components in TypeScript and prefer functional components with hooks. Keep indentation at two spaces and use trailing commas in multi-line literals to match the default Expo formatting. Name screen components and their files in PascalCase when the route allows (`Profile.tsx`), but follow Expo Router conventions for dynamic segments (`[user].tsx`, `(tabs)/index.tsx`). Use camelCase for helpers (`formatDate.ts`) and prefix custom hooks with `use`.

## Testing Guidelines
Automated testing is not yet configured; adopt `jest-expo` when introducing tests. Place specs alongside source inside `__tests__` folders or `*.test.tsx` siblings, and favor React Native Testing Library for UI coverage. Until Jest is wired up, rely on `npm run lint` plus manual verification through `npm run start` on each target platform. Capture regression steps in the pull request description when you validate manually.

## Commit & Pull Request Guidelines
History currently contains only the scaffold, so continue using short, imperative commit subjects (e.g., `Add onboarding tabs`). Add a descriptive body whenever the change spans multiple concerns. Pull requests should include: a concise summary, manual test notes or future test plans, linked issues, and screenshots or screen recordings for visible UI updates. Confirm `npm run lint` succeeds before requesting review.
