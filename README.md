# UMTennis Mobile

**ATP match predictions, player comparisons, and Elo rankings for iOS and Android.**

[Live Web App](https://prediction.umtennis.workers.dev) · [Frontend Repository](https://github.com/umutaylcn/UMTennis) · [Machine Learning API](https://github.com/umutaylcn/umtennis-api)

| Tournament calendar | Showroom | Previous matches |
| --- | --- | --- |
| ![Upcoming ATP tournaments](screenshots/v140-light-en.png) | ![Federer and Nadal in a hypothetical Wimbledon final](screenshots/v140-showroom-en.png) | ![Model probabilities, set totals and accuracy](screenshots/v140-results-en.png) |

## What it does

Compare two players before an ATP match, then check the original prediction against the result.

- **Matches** — Swipe across the calendar to select a match day. When only one date remains, the calendar becomes a simple date label. Each row shows both portraits, ATP rankings, win probabilities, tournament, round, surface, time and match quality. A lime star on the portrait identifies a favorite player. A subtle green glow lines up with that player at the screen edge. Both edges light up if you follow both players. The gold star denotes match quality. Tap a row for the full comparison. Use the magnifier to search for a player or tournament and the sliders to filter. The sheet lists tournament, surface, round and confidence in that order. Available options reflect the selected date, search and other filters. Rounds begin with the final. Select multiple rounds or tournaments and check the match count before applying. When the schedule is empty, the app shows the next tournaments on the calendar.
- **Results** — Review pre-match probabilities, set totals, and prediction accuracy. Use the same filter order and multi-select controls as Matches. A star beside each favorite name and a glow on the left edge flag their matches. The outcome and favorite filters appear only when relevant to the filtered archive. Tap a tournament heading to collapse or expand its matches. Tap a match to see the set scores, prediction outcome and available serve, return and break point statistics. Both portraits link to player profiles. Returning to Results preserves the filters and list position.
- **Showroom** — Explore nine hypothetical matchups between players from selected seasons. These matches stay separate from the live schedule and accuracy calculations.
- **Rankings** — Compare current, season-end, and all-time peak Elo ratings across hard, clay, and grass courts. A lime star marks favorites on podium portraits and beside player names in the list. A green glow marks the left edge of each favorite row. Tap Season to pick an available year directly from the archive grid. Open a player profile to see how their ratings changed over time.
- **Model** — Explore yearly accuracy, feature importance, calibration, and the trade-off between confidence and coverage.

The app supports English, Turkish, French, Spanish, German, and Italian, with 19 time zone options including device time. It follows the system appearance by default. You can switch to light or dark mode in Settings. Favorites, saved matches, and preferences stay on the device.

## Navigation

The app opens on **Matches** in the center of the tab bar. From left to right, the tabs are Showroom, Results, Matches, Rankings, and Model. Drag left for the next tab or right for the previous one. The pages track your finger below a single shared header. The compact title changes with the swipe while the logo, controls and background stay aligned. Both navigation bars use a symmetric green gradient in light and dark mode. The highlight fades between stationary tabs. The expanded bar shows a rounded background behind the active tab. When the bar contracts, a short line above the icon replaces the background. Release a short drag to return to the current page or flick to switch tabs. The calendar and horizontal filters scroll independently. Switch tabs to keep your place, or tap the active tab again to return to the top with your search and filters intact.

Scroll down to make more room for the list. The header shows the current section and the tab bar keeps all five labels visible. Scroll back up to expand both bars. With Reduce Motion enabled, both bars stay expanded.

Gold with a trophy marks the final, silver marks semifinals, and bronze marks quarterfinals. The round label remains visible alongside the color.

## Match analysis

Each matchup includes win probabilities, model confidence, a match quality rating, and side-by-side comparisons of ATP rank, overall and surface Elo, recent form, head-to-head records, serve and return performance, and break points saved.

Rank positions use `#`. Bars show the size of each value, and green highlights the better result. For double faults, the shorter bar indicates fewer errors. Ties and missing values stay neutral. Screen reader labels identify the player with the advantage.

## Player profiles

Tap either portrait or the name under it in Match Analysis, the comparison header, or a ranking entry. Tap the section names or swipe horizontally between Overview, Matches, Stats and Elo. Each section keeps its scroll position. The season selector applies to the first three sections. Elo always shows the player's full rating history.

- **Overview** shows recent form, the next scheduled fixture when available, and tournament results. Open a tournament for its matches. A win before the final only confirms the latest recorded round. A group loss alone does not establish elimination.
- **Matches** filters the player's history by season and court surface, including carpet where recorded. Expand a row for individual set scores, the saved model pick, and a comparison of available serve, return and break point data. The opponent's name opens their profile.
- **Stats** uses all available profile results or the last five or ten. The form strip runs from oldest to newest. Defaults are excluded from the record. Retirements count toward the match record. Each statistical average uses completed matches with a reported value and displays its own sample size.
- **Elo** shows the current rank and rating by surface, career peaks, and an interactive season chart. If a match peak is missing, the highest available season snapshot appears under a separate heading. The archive exporter now retains distinct full names across generations. Ben and Bryan Shelton, for example, have separate peak records.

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

## Reading the results

[Light mode](screenshots/v131-light.png) · [Dark mode](screenshots/v131-dark.png)

The **Model** column shows each player's pre-match win probability. The highlighted percentage marks the model's pick, and the bold player name identifies the actual winner. The **Sets** column shows total sets won. The feed does not include game scores for individual sets.

Select multiple tournaments and rounds to narrow the archive. For example, selecting Paris and Stockholm together with the semifinal and final rounds shows those two rounds from both tournaments. Remove a single filter with its × button or use **Clear filters** to reset the selection.

Search and filters update the accuracy summary. Collapsing a tournament only hides its rows. The archive excludes the Laver Cup, counts retirements (`RET`) using the recorded winner, and excludes disqualifications (`DQ`) from the accuracy denominator.

## Model results

The production model combines **60% XGBoost and 40% Logistic Regression** using **119 pre-match features**. The [machine learning repository](https://github.com/umutaylcn/umtennis-api) documents feature engineering, time-ordered validation, and leakage prevention.

| Evaluation period | Accuracy | ROC-AUC | Log loss | Brier score |
| --- | ---: | ---: | ---: | ---: |
| 2023–2025 held-out test set | 66.2% | 0.726 | 0.608 | 0.211 |
| 2026 partial backtest | 66.0% | 0.733 | 0.602 | 0.208 |

These figures come from historical evaluations. The **Results** tab calculates accuracy from the published predictions that match the current filters.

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

The app refreshes upcoming matches every minute while active and loads the results and Elo archives on demand. Pull down to refresh manually. Zod validates each response before it replaces the last successful copy on the device. That copy remains available offline.

The server supplies predictions, confidence scores, match quality, and Elo ratings. The app bundles the Showroom scenarios, 2027 tournament calendar, and historical model metrics.

### Archive compatibility

The [one-time correction](src/services/eloArchive.ts) handles legacy cached and remote Elo tables dated November 22, 2026. Its [data](src/data/elo-identity-repair.json) comes from comparing the original and corrected exports of the same state. The migration checks the date, row count and player names before applying each change. It leaves current ratings and newer or already corrected tables alone. Remove it once clients no longer need to read the old snapshot.

Results and profiles share the same box score component and match lookup rules. The result screen always keeps the published player order. Conflicting scores, a default, or an ambiguous match leave detailed statistics unavailable.

## Local development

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

## Tests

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

## Data attribution and licensing

The [MIT License](licenses/UMTennis.txt) covers the project source code. Historical ATP data comes from [Jeff Sackmann](https://github.com/JeffSackmann/tennis_atp) through the [Aneeshers archive](https://github.com/Aneeshers/tennis-sackmann-archive). The datasets retain their original license, [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/).

The app includes 209 player portraits for offline use. The match list, rankings podium and player profile frame each photo using its own focal point. The podium and profile use a closer crop. Each player's first initial, surname and win probability stay in the same column next to their portrait. Names can borrow space from the shorter label without moving the percentages. Line breaks occur only at spaces and hyphens. Players with identical abbreviated names get full names, and the analysis screen always shows both full names. The app uses the 2026 selections for Jannik Sinner and Carlos Alcaraz across matches, rankings and profiles. An explicit Showroom season takes priority. Standard portraits and available remote images remain fallbacks. If no image loads, the app displays the player's initials. A Showroom season refers to the player's statistics and may differ from the year of the photograph.

Player images belong to their respective rights holders. Review the [portrait sources](PLAYER_PHOTO_SOURCES.md), [additional photo credits](PHOTO_CREDITS.md), and [artwork notes](ART.md) before any store release.

## Disclaimer

UMTennis is an educational portfolio project. Match probabilities do not guarantee outcomes and should not be used as financial or betting advice.

## Author

Developed by [Umut Ali Yalçın](https://github.com/umutaylcn).
