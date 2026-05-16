# Astro World — Frontend

Premium bright cosmic Indian astrology app.
**by ACR MAX Studios**

This delivery is **frontend only**. It does not touch:
- `functions/`
- Firebase Cloud Functions
- `firestore.rules`
- `firebase.json` (unless your toolchain forces it)
- Admin keys / API secrets

Firestore is read using the **Firebase Web SDK** only.

---

## 1. Install

From `C:\astro-world`:

```bash
npm install firebase lucide-react
```

(React + Vite are assumed already in the project.)

## 2. Paste Firebase config

Open:

```
src/firebase/firebase.js
```

Replace the placeholder `firebaseConfig` object with your project's **public Web config** (Firebase Console → Project Settings → Your Apps → Web App). This is safe to ship in client bundles.

## 3. Run

```bash
npm run dev
```

Build:

```bash
npm run build
```

---

## Files generated

```
src/
  firebase/firebase.js
  services/astroDataService.js
  utils/dateUtils.js
  utils/astroUtils.js
  utils/useFetchData.js
  components/
    layout/AppShell.jsx, AppShell.css
    layout/BottomNav.jsx, BottomNav.css
    layout/Header.jsx,    Header.css
    common/GlassCard.jsx, GlassCard.css
    common/StatusBadge.jsx, StatusBadge.css
    common/LoadingState.jsx
    common/EmptyState.jsx
    common/ErrorState.jsx
    cards/BestTimeCard.jsx
    cards/PanchangQuickGrid.jsx
    cards/FestivalCard.jsx
    cards/HoroscopePreviewCard.jsx
    cards/KundliPreviewCard.jsx
    cards/TimingListCard.jsx
  pages/
    Splash.jsx,         Splash.css
    Onboarding.jsx,     Onboarding.css
    Home.jsx,           Home.css
    PanchangPage.jsx,   PanchangPage.css
    GoodTimingsPage.jsx,GoodTimingsPage.css
    HoroscopePage.jsx,  HoroscopePage.css
    KundliPage.jsx,     KundliPage.css
    Settings.jsx,       Settings.css
  App.jsx, App.css
  main.jsx
  index.css
```

## Test data

Default test date is `2026-05-06` (defined in `src/utils/dateUtils.js` as `DEFAULT_TEST_DATE`).
Switch to today by setting:

```js
export const DEFAULT_TEST_DATE = null;
```

Default profile id: `test_user_001`.

## LocalStorage keys

```
astro_world_language
astro_world_city
astro_world_zodiac
astro_world_profile_id
astro_world_onboarded
```

## Firestore reads only

- `panchang/${date}_${city}_${lang}`
- `panchang_advanced/${date}_${city}_${lang}`
- `daily_horoscope/${date}_${lang}`
- `kundli_profiles/${profileId}`

No admin / no manual fetch from frontend.
