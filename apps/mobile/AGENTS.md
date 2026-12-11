# AGENTS.md

Rules for the Expo app.

- Expo Router. Routes live in `src/app`.
- Keep a single `react` and a single `react-native` version in the workspace.
- Before building UI, read `design/DESIGN.md` and `design/screens`.
- Use NativeWind.
- Do not paste the HTML from `design/screens`. It is a reference only.
- When a Stitch print disagrees with `design/DESIGN.md`, follow the theme.
- Before calling a UI task done, run it in the iOS simulator, take a screenshot (`xcrun simctl io booted screenshot <file>`) and compare it side by side with the matching print in `design/screens`. Fix every difference that `design/DESIGN.md` does not explain, and list the ones left on purpose.

## Structure

```
src/
  app/              routes only
  features/<name>/  hooks, components and pure logic of one feature
  components/ui/    components shared by more than one feature
  api/              the single API client and token storage
```

- Routes in `src/app` stay thin: read the params and render one screen from `features`.
- Components render. They get data and callbacks from props or a hook. They never call the API client.
- Hooks (`use<Name>.ts`) own state and side effects. Only hooks call the API client, through `requireApiClient()`.
- Logic that does not need React (reducers, parsers, sorting) lives in plain `.ts` files with a Vitest spec next to them. These files never import `react-native` or `expo-*`.
- A component may keep local UI state, such as a text field's draft. Anything that calls the API or is shared goes in a hook.
- One component per file, named after the file. Never put two screens in one file.
- Group by feature. Move a file to `components/ui` or `api` only when a second feature needs it.
- No state library until a screen needs state shared across routes.
