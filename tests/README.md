# Browser checks

Run `npm run build` then `npm test` for the three-browser production smoke suite. To include the integration checks, set `NEOZ_INTEGRATION_TESTS=1` in the shell before running `npm test`. In PowerShell use `$env:NEOZ_INTEGRATION_TESTS = "1"`.

The integration server copies the application under the ignored `.playwright/` directory. It inserts an example email and a generated test tone in that local copy. Playwright intercepts Lanyard’s REST and WebSocket calls and exercises the actual presence, clipboard, and audio components. The default build and Vercel upload exclude these fixtures.
