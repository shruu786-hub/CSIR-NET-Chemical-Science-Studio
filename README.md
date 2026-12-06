# CSIR NET Chemical Sciences Interactive Practice Studio

A cross-platform interactive practice application built with **Expo**, **React Native**, **Expo Router**, and **TypeScript** for the **CSIR UGC NET Chemical Sciences (June 2025 Shift Paper)** question bank (`csirnet_chs_jun_2025_q1_92.json`).

---

## 1. Project Overview

**CSIR NET Studio** transforms the structured JSON question bank into a modern, responsive educational app across **Web**, **Android**, and **iOS** from a single codebase.

### Important Dataset Disclosures
- **Question Coverage:** The original examination paper contains **120** questions, while the supplied dataset covers **Questions 1–92** (92 questions total). Questions **93–120** are not yet solved and are strictly excluded rather than fabricated.
- **Solution Provenance:** All answers and explanations in the JSON were worked out independently and are **not** taken from an official NTA/CSIR answer key. This distinction is prominently displayed on the dashboard and explanation cards.
- **Diagram & Confidence Metadata:** Questions originally containing chemical structures, spectra, or geometric figures include descriptive text and optional `confidence` (`lower`) and `note` fields, which are preserved and surfaced transparently after answer submission.

---

## 2. Features

- **Interactive Dashboard:**
  - Displays examination title, session metadata, provenance disclaimer, and overall completion metrics (Available, Answered, Correct, Incorrect, Unanswered, Completion %, and Accuracy %).
  - Prominent **Start / Resume Practice** button that jumps directly to the next unanswered question.
  - Section-wise cards with live progress bars for **Part A**, **Part B**, and **Part C**.
- **Flexible Question Navigation:**
  - Previous and Next question controls.
  - Validated direct question-number jump input (`1–92`) that prevents navigation to unavailable questions (`93–120`).
  - Interactive `1–92` question grid color-coded by status (**Green** = Correct, **Red/Rose** = Incorrect, **Purple/Cyan** = Current, **Slate** = Unanswered).
  - Section filter tabs (`All (92)`, `Part A`, `Part B`, `Part C`) and one-tap section start buttons.
- **Interactive Multiple-Choice Practice:**
  - Clean option selection with spring animations and hover/press feedback.
  - Prevents accidental duplicate submissions and hides correct answers until submission.
  - Immediate visual evaluation with success/error animations, highlighting both the user's choice and the correct option.
  - Optional **Re-attempt Question** support that recalculates statistics accurately without inflating answered counts.
- **Detailed Explanation Interface:**
  - Displays the correct option number, full answer text, original detailed explanation, and any optional `confidence` badge or `note` field from the JSON.
- **Persistent Progress Tracking & Analytics:**
  - Persists user attempts locally via `@react-native-async-storage/async-storage`.
  - Dedicated **Performance Summary (`/results`)** screen with part-wise statistics and a quick-review list of incorrectly answered questions.
- **Responsive Multi-Platform Layout:**
  - Split-pane workspace on desktop/tablet web (`>= 980px`) pairing the active question panel with a persistent `1–92` navigator sidebar.
  - Streamlined single-column layout on mobile devices with a slide-up question navigator drawer.

---

## 3. Technology Stack

| Layer | Technology |
| :--- | :--- |
| Framework | Expo SDK 52 + React Native 0.76 |
| Routing | Expo Router (`app/` file-based routing) |
| Language | TypeScript (strict mode) |
| Animations | React Native Reanimated 3 |
| Gradients & Icons | `expo-linear-gradient`, `@expo/vector-icons` (Ionicons) |
| State & Persistence | React Context + `@react-native-async-storage/async-storage` |

---

## 4. Prerequisites

- **Node.js** (v18 LTS or v20 LTS recommended)
- **npm** (v9+) or **yarn**
- **Expo Go** app on Android/iOS (for physical device testing), or Android Studio / Xcode simulators, or a modern web browser.

---

## 5. Installation & Setup

1. Extract the project archive and navigate into the directory:
   ```bash
   cd csir-net-studio
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Verify TypeScript compilation:
   ```bash
   npm run typecheck
   ```

For local Gemini chat, copy `.env.example` to `.env` and add your API key there. `.env` is ignored by Git; never commit the real key.

---

## 6. Running the Application

### Run on Web
```bash
npm run web
```
Or press `w` after running `npx expo start`.

### Run on Android
```bash
npm run android
```
Or scan the QR code displayed by `npx expo start` using the **Expo Go** app on your Android device.

### Run on iOS
```bash
npm run ios
```
Or scan the QR code displayed by `npx expo start` using the **Camera / Expo Go** app on your iPhone or iPad.

---

### Publish on GitHub Pages

The GitHub Actions workflow deploys the web app when changes are pushed to `main`.

1. Push the workflow and app changes to the `main` branch.
2. In GitHub, open the repository's **Settings → Pages** and choose **GitHub Actions** as the source.
3. Wait for the **Deploy Expo web app to GitHub Pages** workflow to complete.
4. Visit `https://shruu786-hub.github.io/CSIR-NET-Chemical-Science-Studio/`.

The Pages workflow deliberately does not set `EXPO_PUBLIC_GEMINI_API_KEY`. Expo embeds `EXPO_PUBLIC_*` values into browser JavaScript, where every visitor can read them. Keep `.env` for local development; to offer Gemini chat publicly, route requests through a server-side API proxy that stores the key privately.

## 7. Project Directory Structure

```text
csir-net-studio/
├── app/
│   ├── _layout.tsx                  # Root layout with SafeArea & QuizProgressProvider
│   ├── index.tsx                    # Main Dashboard & section overview
│   ├── practice/
│   │   └── [questionNumber].tsx     # Interactive MCQ workspace & navigator
│   └── results.tsx                  # Performance analytics & incorrect review
├── assets/
│   ├── questions.json               # Primary question bank (unmodified JSON)
│   └── csirnet_chs_jun_2025_q1_92.json # Original source archive copy
├── components/
│   ├── AnswerOption.tsx             # Animated selectable option card
│   ├── DashboardCard.tsx            # Hero banner, provenance notice & CTA
│   ├── ExplanationCard.tsx          # Post-submission solution, notes & confidence
│   ├── ProgressCard.tsx             # Animated progress bar & 5-metric summary
│   ├── QuestionCard.tsx             # Full question display & submission state
│   ├── QuestionNavigator.tsx        # 1-92 grid, section filters & jump input
│   └── SectionSelector.tsx          # Part A / B / C quick-launch cards
├── constants/
│   └── theme.ts                     # Dark navy/purple palette, gradients & shadows
├── context/
│   └── QuizProgressContext.tsx      # Global state & AsyncStorage persistence
├── hooks/
│   └── useQuizProgress.ts           # Hook wrapper for progress context
├── types/
│   └── question.ts                  # Strict TypeScript interfaces
├── utils/
│   ├── progressUtils.ts             # Overall & part-wise statistics calculation
│   └── questionParser.ts            # Schema validation, indexing & section lookup
├── app.json
├── babel.config.js
├── package.json
├── tsconfig.json
└── README.md
```

---

## 8. JSON Question-Bank Format

The question bank in `assets/questions.json` follows this schema:

```json
{
  "exam": "CSIR UGC NET Chemical Sciences, June 2025 (shift paper)",
  "source_file": "csirnet_chs_jun_2025.pdf",
  "total_questions_in_paper": 120,
  "questions_included": "1-92",
  "note": "Questions 93-120 not yet solved...",
  "questions": [
    {
      "question_number": 15,
      "section": "Part A - General Aptitude",
      "question": "...",
      "options": [
        { "option": 1, "text": "..." },
        { "option": 2, "text": "..." },
        { "option": 3, "text": "..." },
        { "option": 4, "text": "..." }
      ],
      "correct_option": 4,
      "answer": "...",
      "explanation": "...",
      "confidence": "lower",
      "note": "Diagram-based; best-fit reasoning"
    }
  ]
}
```

### Section Breakdown
- **Part A – General Aptitude:** Questions `1–20` (20 questions)
- **Part B – Chemical Sciences:** Questions `21–60` (40 questions)
- **Part C – Chemical Sciences:** Questions `61–92` (32 questions)

---

## 9. Architecture Details

### Question Navigation & Validation (`utils/questionParser.ts`)
- On startup, `validateAndParseDataset()` verifies that every question has a unique integer `question_number`, four options, and a valid `correct_option`.
- Questions are indexed into a `Map<number, QuestionRecord>` for `O(1)` lookup by question number.
- Direct jump inputs validate against `isValidQuestionNumber()` so out-of-range numbers (such as `0` or `93–120`) display an inline validation message without breaking routing.

### Answer Evaluation & Progress Tracking (`context/QuizProgressContext.tsx`)
- Attempts are keyed by `questionNumber` in an `AttemptsMap` (`Record<number, QuestionAttempt>`).
- Because each question number maps to a single entry in the dictionary, re-submitting or re-attempting a question updates its record in place without inflating `answered` totals.
- Statistics (`computeOverallProgress`) derive all counts dynamically from `attempts`, ensuring the Dashboard, Practice header, Navigator grid, and Results screen stay completely synchronized.

---

## 10. Adding Future Question Banks

1. Replace or add a JSON file in `assets/` adhering to the schema in Section 8.
2. Update the import path in `utils/questionParser.ts` and adjust section boundary ranges in `SECTIONS` if the new paper uses different question ranges.
3. Update `STORAGE_KEY` in `context/QuizProgressContext.tsx` so progress for the new paper is stored independently.

---

## 11. Known Limitations & Future Improvements

- **Incomplete Paper Coverage:** Questions `93–120` are omitted because they are absent from the source dataset.
- **Text-Summarized Diagrams:** Questions originally containing chemical structures or plots rely on textual descriptions; attaching SVG/PNG chemical diagrams per `question_number` is a planned enhancement.
- **Timed Exam Simulation Mode:** Adding a 3-hour countdown timer with CSIR NET negative-marking rules (`+2 / -0.5` for Parts A & B; `+4 / -1` for Part C) would complement the current self-paced learning mode.
