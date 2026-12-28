# UMTennis Mobile

**A React Native app for following ATP singles, comparing players and checking predictions against real results.**

[Live demo](https://prediction.umtennis.workers.dev) · [Web](https://github.com/umutaylcn/UMTennis) · [Mobile](https://github.com/umutaylcn/UMTennis-mobile) · [ML pipeline & API](https://github.com/umutaylcn/umtennis-api)

| Tournament calendar | Showroom | Previous matches |
| --- | --- | --- |
| ![Upcoming ATP tournaments](screenshots/v140-light-en.png) | ![Federer and Nadal in a hypothetical Wimbledon final](screenshots/v140-showroom-en.png) | ![Model probabilities, set totals and accuracy](screenshots/v140-results-en.png) |

## How the predictions compare

UMTennis combines 119 pre-match features with a **60% XGBoost / 40% logistic regression** ensemble. The app displays precomputed probabilities from the same pipeline as the web app.

| 2023–2025 test | Matches | Baseline accuracy | UMTennis accuracy |
| --- | ---: | ---: | ---: |
| General Elo | 7,892 | 64.32% | **66.19%** |
| Higher-ranked ATP player | 7,872 | 63.95% | **66.16%** |

Twenty matches lacked a pre-match ATP rank. On the remaining matches, the model picked **174 more winners** than the ranking rule (+2.21 percentage points). [See the paired evaluation](https://github.com/umutaylcn/umtennis-api#atp-ranking-baseline).

In the app, **Model** shows historical evaluation metrics. **Results** tracks predictions published before play and recalculates accuracy as you filter.

## Explore the app

- **Matches** — Swipe through match days, search for a player or tournament and filter by surface, round or model confidence. Save a matchup or follow a player. When the schedule is empty, the next tournaments take its place.
- **Results** — Compare the recorded probabilities with the winner, open available box scores and see accuracy change with the selected matches.
- **Showroom** — Try nine hypothetical matchups across different seasons, even between tournaments. None enters the public accuracy calculation.
- **Rankings** — Compare overall and surface Elo for the current field, a past season or each player's career peak. Tap a name to follow their rating history.
- **Model** — Inspect yearly accuracy, feature importance and calibration. Change the confidence threshold to see how many matches remain.

The app supports English, Turkish, French, Spanish, German, and Italian, with 19 time zone options including device time. It follows the system appearance by default. You can switch to light or dark mode in Settings. Favorites, saved matches, and preferences stay on the device.

## What works offline?

The app validates each public feed with Zod before replacing the last good copy on the device. A failed refresh leaves previous data available. Bundled player history, portraits and Showroom scenarios let users explore the app without waiting for the next tournament.

## Tech stack

- **Mobile** — React Native 0.88, Expo SDK 58, TypeScript, Expo Router
- **Data** — TanStack Query, Zod, Expo FileSystem
- **Local state** — Zustand, AsyncStorage
- **Interface** — Reanimated, Gesture Handler, React Native SVG, Expo Image, Expo Haptics

## Data flow

The app reads three public JSON feeds served by Cloudflare Workers. No API key, user account, or local Python service is required.

| Feed | Contents |
| --- | --- |
| [upcoming.json](https://prediction.umtennis.workers.dev/data/upcoming.json) | Scheduled matches and precomputed player comparisons |
| [previous.json](https://prediction.umtennis.workers.dev/data/previous.json) | Recorded predictions, winners, match status, and set totals |
| [elo-archive.json](https://prediction.umtennis.workers.dev/data/elo-archive.json) | Current ratings, historical seasons, and career peaks |

The app refreshes upcoming matches every minute while active and loads the results and Elo archives on demand. Pull down to refresh manually.

The server supplies predictions, confidence scores, match quality, and Elo ratings. The app bundles the Showroom scenarios, 2027 tournament calendar, and historical model metrics.

## Run and test

Use Node.js 24 and npm.

```bash
git clone https://github.com/umutaylcn/UMTennis-mobile.git
cd UMTennis-mobile
npm ci
npm start
```

Scan the QR code with a version of Expo Go that supports SDK 58. To run a local native build, use the command for your platform.

| Platform | Requirements | Command |
| --- | --- | --- |
| Android | Android SDK, JDK 21, and a running emulator or connected device | `npm run android` |
| iOS | macOS, Xcode, and the iOS Simulator | `npm run ios` |

### Android test APK

On Windows, run the build script from the repository root in PowerShell.

```powershell
./scripts/test-apk.ps1
```

The script generates the Android project if needed and applies the Windows build path settings. It writes an ARM64 and x86_64 APK to `artifacts/UMTennis-test.apk`. The APK runs without Metro and uses a development signing key for local testing only.

### Offline fixture demo

Run `./scripts/test-apk.ps1 -Demo` on Windows to build `artifacts/UMTennis-demo.apk`. Install **UMTennis Demo** alongside the regular app. The demo has its own storage and opens on 28 sample matches. Select the first date to test a [20-match schedule](screenshots/calendar-day.png) in the Istanbul time zone. Tap **All** to return to the full list. Dates advance at midnight UTC so the schedule stays usable.

Try **Grass + R32** for a half-star match, **Hard + F** for a five-star final, or **Clay + QF** for two quarterfinals. The schedule also covers group matches (RR), unknown start times and matches with no previous meetings. Tap any card to inspect the comparison.

All match details marked **DEMO** are fictional, including ranks, probabilities and player statistics. The regular build excludes the fixture module. Results, rankings and accuracy still use their usual sources in both apps.

### Tests

```bash
npm run check
npm run lint
npm test
npm run test:live
npx expo-doctor
npx expo export --platform android --platform ios --max-workers 2
```

Unit tests use local fixtures and run offline. The live test makes read-only requests to all three feeds. Expo export bundles JavaScript and assets for each platform. Native signing and on-device testing are separate steps.

See the [test report and screenshots](TESTS.md) for Android emulator checks, screen sizes, and the scope of iOS verification.

<details>
<summary>Match analysis, player profiles and scoring rules</summary>

## Match analysis

Each matchup includes win probabilities, model confidence, a match quality rating, and side-by-side comparisons of ATP rank, overall and surface Elo, recent form, head-to-head records, serve and return performance, and break points saved.

Rank positions use `#`. Bars show the size of each value, and green highlights the better result. For double faults, the shorter bar indicates fewer errors. Ties and missing values stay neutral. Screen reader labels identify the player with the advantage.

## Player profiles

Tap either portrait or the name under it in Match Analysis, the comparison header, or a ranking entry. Tap the section names or swipe horizontally between Overview, Matches, Stats and Elo. Each section keeps its scroll position. The season selector applies to the first three sections. Elo always shows the player's full rating history.

- **Overview** shows recent form, the next scheduled fixture when available, and tournament results. Open a tournament for its matches. A win before the final only confirms the latest recorded round. A group loss alone does not establish elimination.
- **Matches** filters the player's history by season and court surface, including carpet where recorded. Expand a row for individual set scores, the saved model pick, and a comparison of available serve, return and break point data. The opponent's name opens their profile.
- **Stats** uses all available profile results or the last five or ten. The form strip runs from oldest to newest. Defaults are excluded from the record. Retirements count toward the match record. Each statistical average uses completed matches with a reported value and displays its own sample size.
- **Elo** shows the current rank and rating by surface, career peaks, and an interactive season chart. If a match peak is missing, the highest available season snapshot appears under a separate heading. The archive exporter now retains distinct full names across generations. Ben and Bryan Shelton, for example, have separate peak records.

## Reading the results

[Light mode](screenshots/v131-light.png) · [Dark mode](screenshots/v131-dark.png)

The **Model** column shows each player's pre-match win probability. The highlighted percentage marks the model's pick, and the bold player name identifies the actual winner. The **Sets** column shows total sets won. The feed does not include game scores for individual sets.

Select multiple tournaments and rounds to narrow the archive. For example, selecting Paris and Stockholm together with the semifinal and final rounds shows those two rounds from both tournaments. Remove a single filter with its × button or use **Clear filters** to reset the selection.

Search and filters update the accuracy summary. Collapsing a tournament only hides its rows. The archive excludes the Laver Cup, counts retirements (`RET`) using the recorded winner, and excludes disqualifications (`DQ`) from the accuracy denominator.

## Historical probability metrics

| Evaluation period | Accuracy | ROC-AUC | Log loss | Brier score |
| --- | ---: | ---: | ---: | ---: |
| 2023–2025 held-out test set | 66.19% | 0.726 | 0.608 | 0.211 |
| 2026 partial backtest | 65.96% | 0.733 | 0.602 | 0.208 |

The ranking rule picks a winner without assigning a probability, so it has no log loss or Brier score here. See the [evaluation report](https://github.com/umutaylcn/umtennis-api/blob/main/reports/evaluation_report.json) for accuracy at different confidence thresholds.

</details>

<details>
<summary>Profile data, archive compatibility and project structure</summary>

### Reusing the profile on the web

[The profile selectors](src/profile/index.ts) are pure TypeScript. They have no dependency on Expo, React Native, storage, or a network client. Supply the same validated feeds and optionally the bundled index. The UI can use its own routing, charts and localization. [Profile tests](tests/profile.test.ts) exercise this contract without a device.

```ts
import { playerMatches, playerRatings, tournaments, performance } from "./src/profile";
import snapshot from "./src/data/profile-results.json";

const matches = playerMatches(name, previous.matches, snapshot);
const events = tournaments(matches);
const averages = performance(matches.slice(0, 10));
const ratings = playerRatings(name, archive);
```

The [profile index](src/data/profile-results.json) includes 106,468 available singles results for 2,419 players from the 1990 season through November 22, 2026. Team competitions, walkovers, defaults and abandoned matches are excluded from the historical supplement. These totals reflect the available archive and may differ from official career records. Each player has an independent compressed block so opening a profile only decodes that player's results. The ATP tournament ID determines the season even if an event started in December of the previous year. Older matches use the tournament month because the archive provides tournament start dates. The previous feed supplies new results and wins on conflicts. Set details and box scores remain unavailable for new matches when the feed lacks them. The supplement never contributes to model accuracy or rankings.

The checked-in snapshot works offline without Python. [The optional extraction script](scripts/profile_snapshot.py) documents how to reproduce it from the trusted local UMTennis results table, 2026 season CSV and Sackmann singles archive using Python and pandas in the parent workspace. It writes only the mobile index. It does not import the prediction pipeline or run any update automation. The historical data keeps the attribution and noncommercial share-alike terms below. Review provider permissions before distributing the data.

### Archive compatibility

The [one-time correction](src/services/eloArchive.ts) handles legacy cached and remote Elo tables dated November 22, 2026. Its [data](src/data/elo-identity-repair.json) comes from comparing the original and corrected exports of the same state. The migration checks the date, row count and player names before applying each change. It leaves current ratings and newer or already corrected tables alone. Remove it once clients no longer need to read the old snapshot.

Results and profiles share the same box score component and match lookup rules. The result screen always keeps the published player order. Conflicting scores, a default, or an ambiguous match leave detailed statistics unavailable.

## Repository structure

```text
app/              Expo Router tabs, match analysis, player profiles, and settings
src/components/   Shared controls, player portraits, and matchup cards
src/charts/       Interactive Elo and accuracy charts
src/data/         Showroom scenarios, tournament calendar, and player mappings
src/i18n/         Language selection and localized formatting
src/schemas/      Zod schemas for public feeds
src/services/     Fetching, refresh intervals, and offline storage
src/store/        Preferences, favorite players, and saved matches
src/theme/        Colors, typography, and shared styles
src/utils/        Search filters, comparisons, and result grouping
assets/           Fonts, court visuals, app icons, and player portraits
scripts/          Local Android build tools
tests/            Offline fixtures, unit tests, and live feed checks
screenshots/      Android emulator captures
```

</details>

## Data attribution and licensing

The [MIT License](licenses/UMTennis.txt) covers the project source code. Historical ATP data comes from [Jeff Sackmann](https://github.com/JeffSackmann/tennis_atp) through the [Aneeshers archive](https://github.com/Aneeshers/tennis-sackmann-archive). The datasets retain their original license, [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/).

The app includes offline portraits and falls back to initials when no image is available. A Showroom season refers to the player's statistics and may differ from the year of the photograph.

Player images belong to their respective rights holders. Review the [portrait sources](PLAYER_PHOTO_SOURCES.md), [additional photo credits](PHOTO_CREDITS.md), and [artwork notes](ART.md) before any store release.

## Disclaimer

UMTennis is an educational portfolio project. Match probabilities do not guarantee outcomes and should not be used as financial or betting advice.

## Author

Developed by [Umut Ali Yalçın](https://github.com/umutaylcn).
