# KAIROS — shipping checklist

## 1. Go live (2 minutes)
1. Run `npm run build` — output lands in `dist/`.
2. Open **https://app.netlify.com/drop** and drag the `dist/` folder onto the page.
3. Copy your new URL (e.g. `https://calm-otter-123abc.netlify.app`). Done — it's live, HTTPS, free.
4. Optional: claim the site with a free Netlify account and attach a custom domain (e.g. `kairos.app` via any registrar).

## 2. Test on your phone
- **Android:** open the URL in Chrome → ⋮ → *Install app* (or tap the `install` chip in the header). Opens full-screen from the home screen.
- **iOS:** open in Safari → Share → *Add to Home Screen*.
- The app works offline after first visit. First interrupt arrives ~2.4 s after open; if today's random times are hours away and nothing has fired yet, the next one is pulled forward to within ~2–5 min so new users feel the loop immediately.

## 3. Ship the APK
1. Go to **https://www.pwabuilder.com**, paste your Netlify URL, click *Start*.
2. *Package for stores* → **Android** → *Generate Package* → download the zip.
3. Inside is `app-release-signed.apk`. Sideload it on your phone (allow "Install unknown apps").
4. For the Play Store later: the same flow gives you the signed bundle + signing key; you'll need a $25 one-time developer account.

## 4. Know your edges (be honest about these)
- **Notifications:** fire as real system notifications while the app/tab is open or minimized (permission prompt is built in). Truly *background* push — phone asleep, app closed — needs the native route: wrap with **Capacitor** (`@capacitor/local-notifications`) or rebuild on **Expo** (`expo-notifications`). The scheduler and prompts here port over unchanged.
- **Data:** everything (history, schedule, quota) lives in the device's localStorage. Nothing leaves the phone unless the user configures a synthesis channel.
- **Synthesis:** works out of the box via the built-in engine. Optional OpenAI-compatible channel (Groq / Together / Ollama, `qwen2.5-7b-instruct`) configurable in Settings.
- **Payments:** the Patron toggle is a functional stub. Wire Stripe Checkout (or RevenueCat once native) before charging real money.

## 5. Rebuild loop
Any change → `npm run build` → drag `dist/` to Netlify again (or link the repo once and it auto-deploys on push). Bump the service-worker cache name in `public/sw.js` (`kairos-v1` → `kairos-v2`) when you ship an update so returning users pick it up.
