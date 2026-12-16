# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Project purpose

A practice app for **Vietnamese IT people (developers, BrSE/comtors, testers, job seekers) at
TOPIK 2–4** who work in outsourcing and need to communicate with **Korean clients**. It started as
a tool for one Java developer at TOPIK 3 and is now opened to that wider group: no accounts, everything
stays on the device, and a first-run welcome asks for role, level and daily minutes.

Content should target realistic situations, for example:
- Daily stand-ups, progress reports, and explaining delays (진행 상황 보고, 일정 지연 설명)
- Clarifying requirements and specs (요구사항 확인)
- Bug reports, incident handling, and deploy notices (버그, 장애 대응, 배포 공지)
- Code review and technical explanation (Java, Spring, DB, API terms)
- Email, Slack/KakaoWork messages, and meeting phrases
- Appropriate politeness levels (하십시오체 / 해요체) and business honorifics

The difficulty should sit at TOPIK 3–4: build from intermediate grammar toward natural business
Korean. Don't assume beginner-level explanations are needed, and don't use advanced literary
Korean either.

## Language rules

- **All UI text is in Vietnamese** (buttons, labels, instructions, feedback, error messages).
- **All learning content is in Korean** (phrases, dialogues, example sentences).
- Translations and explanations of the content are in Vietnamese. English IT terms may appear
  where Koreans actually use them (e.g. 배포, 커밋, 머지, PR).
- Keep UI strings in one place (e.g. `src/i18n/vi.ts`). Don't scatter literal strings across
  components.
- Code, identifiers, comments, and commit messages are in English.

## Phases

### Phase 1 (current): static frontend only
- **React + Vite + TypeScript**, no backend.
- Content lives in **JSON files under `public/data/`** and is fetched at runtime with `fetch`.
- User progress is stored in **`localStorage`**.
- Deployed to **Vercel** as a static site.

### Phase 2 (optional): backend
- **Spring Boot 3 on Java 21**, in `/backend`, deployed on **Render free tier**.
- Likely uses: progress sync across devices and possibly answer checking or content APIs.
- **Hard rule: the frontend must always work without the backend.** The backend only adds
  to the app and is never required:
  - JSON + localStorage stay the source of truth for offline/standalone use.
  - All backend calls go through one API module, with a short timeout and a silent fallback
    to local data. Render free tier cold starts can take 30s or more, so never block the UI
    waiting on it.
  - The backend URL comes from an env var (`VITE_API_BASE_URL`). If it is unset, the app runs
    without any backend calls.
- Phase 2 has started: `backend/` exists (see "Backend" below).

## Backend (`backend/`)

- Packages: `ai` (`AiProvider` with `NoAiProvider` default, `ClaudeProvider` via the official
  Anthropic Java SDK with structured outputs, `OllamaProvider`; chosen in `AiConfig` from
  `AI_PROVIDER`), `tutor` (prompts + DTOs), `progress` (file store), `web` (controller +
  error mapping), `config` (properties, CORS filter, access-key filter).
- Endpoints: `GET /api/health` (always open), `POST /api/roleplay`, `POST /api/email/check`,
  `GET/PUT /api/progress`. Errors: `{error, message}`; the frontend switches on `error`.
- Secrets only from env vars (`ANTHROPIC_API_KEY`, `APP_ACCESS_KEY`). Never put them in
  `application.yml`, the frontend, or the repo.
- CORS runs as the first servlet filter so error responses (e.g. 401) still carry CORS
  headers. Keep it that way, or the browser reports auth errors as network errors.
- The progress snapshot is opaque JSON (the frontend's `kp:progress:v1` object). The backend
  must not reshape it.
- Commands: `cd backend && ./mvnw test`, `./mvnw spring-boot:run`. CI (`.github/workflows/backend.yml`) runs `./mvnw -B verify` on every PR (required check on `master`, so it has no path filter) and on pushes to `master` that touch `backend/`; it caches the wrapper's Maven
  distribution (`~/.m2/wrapper`) and on a miss downloads it with retries, alternating `repo1.maven.org` and
  `repo.maven.apache.org` (`MVNW_REPOURL`), because Maven Central has answered GitHub runners with 429 / failed fetches. Tests need no API key:
  `ClaudeProviderTest` runs the real SDK against a local fake HTTP server.

## Frontend ↔ backend rules

- With no URL (`kp:backend:v1` unset and `VITE_API_BASE_URL` unset), no backend request is
  made and the UI shows nothing backend-related except the ⚙️ Settings link.
- All calls go through `src/api/client.ts` (timeouts: health 70 s for Render cold starts,
  AI 120 s, sync 30 s). Network failures set status `offline`, and `BackendBanner` shows a
  notice. Callers must handle `ApiError` and fall back to static content.
- Sync is manual (upload / download with confirmation). `importProgress` reuses the same
  validation as reading localStorage.

## Structure

```
/
├── public/data/          # Learning content: basics, hangul, scenarios, emails, messages, vocab, grammar, shadowing, patterns, numbers, interpret, meetings .json (+ audio-index.json)
├── public/audio/         # Natural-voice MP3s (generated by `npm run tts`, scripts/tts.py); served from GitHub Pages in production
├── src/
│   ├── types.ts          # Content types (Scenario, EmailExercise, VocabItem)
│   ├── components/       # Layout, SpeakButton, ContentGate, SpeakPractice (speaking core), ShadowingCard, PatternDrill, ScenarioTurnDrill, VoiceAnswer, ...
│   ├── pages/            # Home, Daily, Hangul(+Lesson), Basics(+Lesson), Weak, Shadowing, Patterns, Listening, Interpret, Scenarios(+Player), Emails(+Exercise), Flashcards, Speaking (hub; free drill at /speaking/free), Progress, Custom(+Practice)
│   ├── data/             # validate.ts (runtime checks), content.ts (fetch + useContent)
│   ├── storage/          # progress.ts, prefs.ts, backend.ts, custom.ts: the only modules that touch localStorage
│   ├── custom/           # Custom questions: parse.ts (Q:/A:/VI: text), items.ts (validate/merge), score.ts (best score, "chưa thuộc")
│   ├── srs/sm2.ts        # SM-2 spaced repetition
│   ├── practice/         # decks.ts (topics, SRS keys, rating → grade), plan.ts (daily 5-minute plan, streak), path.ts (4-week path), listening.ts (listening questions), weak.ts (weak items, 7-day stats)
│   ├── patterns/fill.ts  # Fill pattern frames, pick particles (pure, tested)
│   ├── speech.ts         # SpeechSynthesis (ko-KR): voice, pitch and rate from prefs
│   ├── typing/           # hangul.ts (두벌식 keystrokes, typing progress), drills.ts (key lessons, content lines)
│   ├── speaking/         # compare.ts (answer similarity, syllable diff), josa.ts (은/는 by batchim), recognition.ts, recorder.ts
│   ├── api/              # client.ts: the ONLY module that calls the backend; messages.ts
│   ├── i18n/vi.ts        # Vietnamese UI strings
│   ├── lazyPage.ts       # Route-level code splitting (one reload when a chunk is gone after a deploy; guard in reloadGuard.ts)
│   └── main.tsx, App.tsx # Router setup (react-router, BrowserRouter); Home eager, every other page lazy
├── backend/              # Optional Spring Boot 3 / Java 21 service (see backend/README.md)
├── render.yaml           # Render Blueprint for backend/
├── public/manifest.webmanifest, public/icons/   # PWA manifest + icons
├── sw/sw.js              # Service worker template (built into dist/sw.js by vite.config.ts)
├── vercel.json           # Build command, SPA rewrites, cache headers
├── README.md             # Setup + deploy steps
├── TODO.md               # Planned improvements (tick items as they ship)
└── CLAUDE.md
```

## Content (JSON) conventions

- Each file is `{ "version": 1, "items": [...] }`. Item types live in `src/types.ts`; the
  hand-written runtime checks in `src/data/validate.ts` must mirror them. When a type changes,
  update both.
- **Adding content needs no code changes**: append items to the JSON file and run `npm test`
  (`src/data/content.test.ts` validates every file, unique ids, and for emails that each
  `corrections[].wrong` is an exact substring of `draft`). At runtime, invalid items are
  skipped with a console warning instead of breaking the app.
- Scenario `partner` (optional, Vietnamese): who talks to the learner ("Trưởng nhóm", "Đồng nghiệp"); shown on the
  bubbles and the static pages (`scenarioPartner` in `src/practice/scenarioPlay.ts`). Default: client, or interviewer
  for `interview`. `/scenarios/<id>?turn=N` starts at turn N (earlier turns shown with the model answer, not scored,
  no result saved).
- Scenario turns have 2-3 choices with exactly one `correct: true`; vary its position.
- Vocab `tags` are lowercase English (e.g. `dev`, `db`, `deploy`, `pm`, `meeting`, `email`);
  the flashcard tag filter is built from them. Tech vocab ids start with `t-`, workplace
  vocab with `w-`. No duplicate `ko` values.
- Vocab `example.grammar` (optional): 1-3 `GrammarPoint`s per sentence (`pattern`, `form`,
  `meaningVi`, optional `noteVi`). `pattern` uses TOPIK notation only (`-아/어서`, `-(으)ㄴ 후에`,
  `N와/과`; no Vietnamese inside, tested). `form` must be an exact substring of `example.ko` (validated);
  it is highlighted with numbers on the flipped flashcard, overlapping forms share one highlight.
- `shadowing.json` (`ShadowingItem`): `id` (`sh-`, `sv-` survival, `cs-` cushion, `mt-` meeting, `tc-` tech, `ld-` lead, `cu-` culture/forms of address, `on-` online meetings, `ph-` phone calls, `iv-` job interviews), `level` 1-3,
  `topic` (one of `SHADOWING_TOPICS` in `src/practice/decks.ts`, labels in `vi.shadowing.topics`; tested),
  `ko`, `pron` (whole sentence in `[...]`, standard sound-change rules: 연음, 비음화, 유음화, 경음화),
  `vi`, optional `notes` (Vietnamese). The `survival` deck is pinned on the home page.
- `patterns.json` (`PatternItem`): `pattern` is a Korean frame with `{slot}` placeholders and
  particle pairs like `{은/는}`, `{이/가}`, `{을/를}`, `{으로/로}` that `fillPattern` resolves from the
  batchim of the text before them (`josa.ts`; digits/Latin letters are read Sino-Korean/letter names).
  `vi` uses the same slots; each slot lists `{ ko, vi }` fillers. Every combination gets TTS audio,
  so keep slots to ~4 words.
- Vocab optional `pron` (`[...]`), `type` (`noun | verb | phrase`) and `collocation` are shown on
  the flipped card and used by the speaking flashcards.
- `numbers.json` (`NumberItem`, listening "Số, ngày giờ"): a sentence with a date/time/amount/count,
  `choices` (2-4, Vietnamese notation like `3/10 (T7) 22:00`, `15.000.000 ₩`) and `answer` (index; the
  UI shuffles). Distractors should be realistic mishearings (10월 3일 vs 3월 10일, 천오백만 vs 백오십만).
- `interpret.json` (`InterpretItem`, page `/interpret` "Phiên dịch nói"): `id` (`ip-`), `topic` (one of
  `INTERPRET_TOPICS` in `src/practice/decks.ts`, labels in `vi.interpret.topics`; tested), `vi` (what the
  Vietnamese team says), `ko` (natural 하십시오체 for the client), optional `note`. Two directions: Việt → Hàn
  (say it, recorded with `SpeakPractice`, SRS key `interpret:<id>`) and Hàn → Việt (hear it, say it in
  Vietnamese, reveal, self-rate; key `interpret-ko:<id>`). Both feed "Câu cần luyện lại".
- `messages.json` (`MessageExercise`, page `/messages` "Tin nhắn Slack / KakaoWork", entry on the Scenarios and
  Emails pages): `id` (`msg-`), `topic` (one of `MESSAGE_TOPICS`, labels in `vi.messages.topics`; tested), `to`,
  `situation` (Vietnamese), `model` (natural 하십시오체 chat message, `\n` between lines), 1-4 `phrases` whose `ko`
  must be an exact substring of `model` (validated; highlighted, and ticked when the learner's text contains
  them, ignoring spaces/punctuation: `src/practice/messages.ts`), optional `note`. Self-rated into SRS `message:<id>`.
- `meetings.json` (`MeetingItem`, listening mode "Họp"): `id` (`lm-`), 2-3 `speakers` (`id`, `name`, `voice`
  male/female), `lines` (`speaker`, `ko`, `vi`), `questions` (Vietnamese `q`, 2-4 `choices`, `answer`; the UI
  shuffles). Lines play in sequence, each with its speaker's natural voice (`speakKoreanAs`), transcript only after
  answering. "Nghe từng câu" (numbered chips with the speaker's Korean name, no text) replays one line at a time before
  the questions; open by default for TOPIK 2 profiles. Saved as `listen:meeting:<id>` (right only when every answer is right).
- `basics.json` (`BasicLesson`, pages `/basics` and `/basics/:id` "Nghe nói sơ cấp", TOPIK 1-2; card on the Nói & nghe hub,
  and the "Gợi ý cho bạn" card on Home for TOPIK 2 profiles): `id` (`bs-`), `level` 1 or 2, Vietnamese `title` and `intro`,
  3-8 `words` (`{ ko, vi }`), 4-10 `lines` (`ko`, `pron` in `[...]`, `vi` (distinct within a lesson: they are the quiz
  options), optional Vietnamese `note`). Short everyday office sentences, mostly 해요체 plus fixed 하십시오체 phrases.
  Three tabs (`?tab=`): words, "Nghe & nói" (`SpeakPractice`, SRS `basic:<id>:<i>`) and "Nghe hiểu" (hear, pick the
  meaning among the lesson's lines, `listen:basic:<id>:<i>`; `src/practice/basics.ts`, pure, tested). Lines are keyed
  by index: only append, never reorder or remove. Both keys feed "Câu cần luyện lại". Not part of the daily plan.
  Beginner grammar lives in `grammar.json` (group `basic`, ids `gr-b-`, at the end of the file) and beginner dialogues in
  `scenarios.json` (category `basic`, ids `basic-`, short 해요체 turns); `/basics` links to `/grammar?group=basic`
  (the grammar list reads `?group=`) and `/scenarios?cat=basic`.
- `hangul.json` (`HangulLesson`, pages `/hangul` and `/hangul/:id` "Bảng chữ cái Hangul", absolute beginners up to TOPIK 1;
  first card on the Nói & nghe hub and at the top of `/basics`): `id` (`hg-`), Vietnamese `title`, `intro`, optional `tips`,
  0-8 `letters` (`char` (one letter, or same-sounding letters like `ㅐ ㅔ` so homophones are never quiz options against
  each other), optional `name` (기역), Vietnamese `sound`, `syllable` = one Hangul syllable read aloud and quizzed, optional
  `note`, optional `confuse` = 1-3 close-sounding syllables used as options), 4-12 `words` (`ko`, `vi`, optional `pron`,
  `note`, `confuse`). Tabs (`?tab=`): letters (tap to hear), "Tập đọc" (read, then reveal), "Nghe chọn chữ" (hear, pick the
  spelling; `listen:hangul:<id>:l<i>` / `:w<i>`, feeds "Câu cần luyện lại"). Keyed by index: only append. The index page
  also has a syllable builder (`composeSyllable`, `finalSound` in `src/practice/hangul.ts`, pure, tested).
- `grammar.json` (`GrammarLesson`, pages `/grammar` and `/grammar/:id` "Ngữ pháp công sở", link on the Flashcards page;
  replaced the K-pop songs section, `/songs/*` redirects here): `id` (`gr-`, ASCII), `group` (one of `GRAMMAR_GROUPS` in
  `src/practice/decks.ts`, labels in `vi.grammar.groups`; tested), `pattern` (TOPIK notation, tested like vocab; vocab
  examples whose `grammar[].pattern` is identical are shown as extra examples), `meaningVi`, `usageVi`, optional `levels`
  (`peer` / `lead` / `client`, each `{ ko, vi }`: the same idea at three politeness levels), 2-4 `examples`, optional
  `mistake` (`wrong`, `right`, `vi` = what was meant, `noteVi`; only `right` is read aloud), 1-3 `quiz` items (Vietnamese
  `q`, 2-4 Korean `choices`, `answer`, `answerVi` shown after answering, `explainVi`; the UI shuffles). Every Korean line
  on the lesson page has a Vietnamese meaning next to it. `GrammarQuiz` saves `grammar:<id>` (grade 4 all right, else 1), so failed
  lessons show up in "Câu cần luyện lại".
- `episodes.json` (`Episode`, page `/passive` "Nghe thụ động", card on the Nói & nghe hub) is **generated**, never
  edited: `npm run episodes` (also run by `tts.yml` after `tts.py`) builds one long MP3 per `EPISODES` entry in
  `src/practice/episodes.ts` (shadowing topics, or one example per grammar lesson) into `public/audio/episodes/<id>.mp3`:
  per line Korean, a pause as long as the line, Korean again, the Vietnamese meaning (`public/audio/vi/`), a pause.
  It is assembled as PCM so `lines[].start` are exact. One file (not a JS playlist) is what keeps playing with the
  screen locked; Media Session gives lock-screen controls (prev/next = line). Episodes stream from the audio hosts
  (Pages, then jsDelivr); the service worker skips `/audio/episodes/` (Range requests), and "Tải về" stores a copy in
  the `kp-episodes-v1` cache (`src/storage/episodes.ts`), used the next time the episode is opened.
- Each item has a stable string `id` (e.g. `"standup-001"`). Progress is keyed by these ids,
  so **never rename or reuse an id** once it ships.
- Typical item fields: `id`, `ko` (Korean), `vi` (Vietnamese meaning), optional `romanization`,
  `note` (usage/politeness note in Vietnamese), `tags`, `level`.
- Include a top-level `version` field in each file so content changes can be detected.
- Korean content must be natural workplace Korean. Pay attention to the politeness level and
  mention it in `note` when it matters.

## Speaking practice

- Natural voices: every Korean sentence in static content has pre-generated MP3s in
  `public/audio/{male,female}/<audioKey(text)>.mp3` (Edge TTS: InJoon / SunHi), listed in
  `public/data/audio-index.json`. iOS only exposes one built-in voice (Yuna) to web pages, so
  this is the only way to get a male voice there. **After adding or editing content, run
  `npm run tts`** (needs `pip install edge-tts` and ffmpeg; skips existing files, `--prune`
  removes orphans; exits non-zero when nothing could be generated). On every push of content to `master`,
  `.github/workflows/tts.yml` runs the same steps on GitHub and opens a PR (`auto/tts`) with only the audio files and
  `audio-index.json`. Missing files fall back to the device voice, so content still works without it.
  `audioKey` (cyrb53 of the trimmed text) is pinned by a test: never change it. Playback is
  fetch → blob → one shared `<audio>` element (unlocked with a silent clip inside the tap, before the fetch, for iOS: a play() started after a slow fetch is no longer
  user-initiated and WebKit blocks it; production adds a `preconnect` to the audio host);
  the service worker caches `/audio/` on first use in `kp-audio-v1` (not precached).
- Audio hosting: the MP3s (~140 MB) are **not** in the Vercel deployment (each deployment stored a copy and
  filled the free 10 GB Deployment Storage). `.github/workflows/audio-pages.yml` publishes `public/audio` to
  GitHub Pages (`https://nhat111.github.io/korean-practice/audio/...`, CORS `*`) on every push to `master` that
  touches it. Production builds load from there (`PAGES_AUDIO_BASE` / `__AUDIO_BASE__` in `vite.config.ts`,
  override with `VITE_AUDIO_BASE_URL`; empty = this origin) and drop `dist/audio`; dev serves `public/audio`.
  If Pages fails (blocked `*.github.io` on company networks, a 404, a non-audio block page, 6 s timeout) `fetchAudio` in
  `speech.ts` falls back to jsDelivr (`CDN_AUDIO_BASE` / `__AUDIO_FALLBACK__`, the same files from the repo) and keeps
  using the host that answered for the session; the service worker caches both hosts.
  The service worker caches Pages URLs in the same `kp-audio-v1` and still answers from copies cached under
  the old same-origin `/audio/` path. Keep `audioUrl(voice, text, base)` free of Vite globals:
  `scripts/tts-jobs.ts` imports `audioKey.ts` in plain Node.
- Voice: `kp:prefs:v1` holds `voiceSource` ('male' | 'female' | 'device', default 'male'),
  `speechRate` (0.5-1.2, applied as `playbackRate` for MP3s), `voiceURI` ('' = automatic) and `deepVoice`
  (pitch 0.7 to approximate a male voice). Missing fields default, so old prefs still load.
  Voice gender is only guessed from known voice names (`guessGender` in `speech.ts`).
- All browser speech features are optional. Always feature-detect (`isSpeechSupported`,
  `isRecordingSupported`, `isRecognitionSupported`) and keep a fallback:
  no SpeechRecognition (e.g. Firefox) → record with MediaRecorder + self-assessment.
  iOS Home Screen (standalone) mode also counts as unsupported: WebKit's recognizer can hang
  and freeze the page there. `useSpeechRecognition` cancels TTS before listening and uses
  timers to force an end if the engine never fires `end`.
- Recordings are in-memory object URLs only (never stored or uploaded); speaking *history* (text, score,
  self-rating) is stored in progress, capped at 300 entries. Recordings play on the same shared
  `<audio>` element as the model (`playRecording` in `speech.ts`) so "model → mine → model" works on iOS.
- `SpeakPractice` is the shared speaking core (record by tap or hold, level meter from an
  `AnalyserNode`, a player-style row "Nghe mẫu · Ghi âm · Tự động" with one status line under it,
  parts + a speed button cycling 0.7/0.85/1x (= the global `speechRate`) in a toolbar, 3-level
  self-rating). Keep it compact: no extra help paragraphs. With `srsKey` the rating schedules the item in `Progress.srs` (keys from `srsKey` in
  `practice/decks.ts`: `shadowing:<id>`, `pattern:<id>`, `scenario:<id>:<turn>`, `vocab-speak:<id>`;
  rating → SM-2 grade 1/3/4). `revealed={false}` hides the model until the learner asked for the answer.
  Recognition is an optional `AutoCheck` inside it; a recognition score also rates the line once (≥85 good, ≥`PASS_SCORE`
  ok, else bad) if the learner hasn't, so a machine-checked line unlocks "Tiếp" in the daily plan without recording.
  Denied microphone shows `MicHelp`.
- Long lines are split by `splitParts` (`src/speaking/segments.ts`: sentences, plus commas inside
  sentences over 22 characters) so `SpeakPractice` can drill one part at a time; parts get their own
  MP3s (`spokenTexts` adds them for scenario model answers, vocab examples and shadowing). Only the
  whole line is self-rated into the SRS.
- One-tap shadowing: model → `recorder.start({ autoStop: true })` (stops ~1.3 s after the speaker goes
  quiet, using the analyser level over a calibrated noise floor) → own recording → model. The level
  meter shares one AudioContext that must be resumed inside a tap (`unlockAudioInput`), or iOS keeps it
  suspended and the level reads 0.
- Recognition runs `continuous` (ended by our silence timer) so long answers aren't cut at the first
  pause, except on Android where Chrome repeats results; transcripts are rebuilt from `e.results`.
- Listening (`/listening`, under the Nói & nghe tab): "Chọn ý" (meaning of shadowing/vocab/model-answer
  lines ≤ 40 characters, distractors from the same group and of similar length), "Chép" (type what
  you hear, lines ≤ 28 characters incl. client lines and answer parts, scored with `compareAnswer`) and
  "Số, giờ" (`numbers.json`), "Ngữ pháp" (hear a `grammar.json` example, pick its pattern; key `listen:grammar:<id>:<i>`;
  a wrong option is never a pattern whose literal Hangul (`patternMarkers`) is in the sentence, and patterns whose form
  can't be spotted, like `-아/어서` or `-(으)시-`, are never wrong options) and "Họp" (`meetings.json`, multi-speaker). Lines play on show at the listening speed (`prefs.listenRate`, `ListenSpeedButton` cycles 0.75/0.85/1/1.15x, default 1x,
  separate from the model `speechRate`); in "Họp" a speed change restarts from the current line. Each answer is
  saved in the SRS as `listen:<source key>` (grade 4 right / 1 wrong). Question building is pure in
  `src/practice/listening.ts`.
- "Câu cần luyện lại" (`/weak`, from Progress and Home): `weakKeys` picks SRS entries whose last rating
  failed (`reps === 0`) or that stay hard (`ef < 2.0`), last-failed first, max 20. `WeakPage` resolves each
  key back to its content and drill (shadowing, pattern, scenario turn; `listen:*` and `vocab-speak:*` are
  shadowed again with `SpeakPractice`, rated into the same key; `message:*` reopens `MessageCard`, `basic:*` and `listen:basic:*` are shadowed with `SpeakPractice`,
  `listen:meeting:*` reopens `MeetingCard`, `grammar:*` reopens `GrammarQuiz`). Keys whose content is gone are skipped before the limit.
- "Báo câu sai": `ReportButton` (key + Korean line + optional note) sits under shadowing lines, pattern answers,
  interpret answers, scenario model answers, listening reveals, flashcard examples and grammar lessons. Settings lists the flags
  and exports them as JSON so content can be fixed; nothing is uploaded.
- The daily 5-minute plan is 3 shadowing, 3 patterns, 1 survival, 1 scenario turn, 1 listening "Số, ngày giờ"
  (`listen:number:<id>`), 1 interpreting Việt → Hàn (`interpret:<id>`), 1 chat message (`message:<id>`) and 1 grammar quiz
  (`grammar:<id>`, due lessons first), due items first; 10/15-minute sessions scale the counts and add one meeting (`listen:meeting:<id>`).
- Home: a typographic hero (a workplace greeting by time of day, `greetingSlot` + `vi.home.greetings`, with a speak
  button; stats only once any is above 0), then "Mục tiêu hôm nay": today's rated daily-plan steps
  (`daily[today].planSteps`, bumped by `savePlanStep` when "Tiếp" is pressed on `/daily`; skips and practice elsewhere
  don't count, so the goal matches the recipe chips) against `dailyTarget(minutes / 5)` (= the daily plan size), what the session contains
  (`planRecipe`, chips), Monday-to-Sunday `WeekDots`, one start button to `/daily`; then "Từ vựng hôm nay"
  (`WordRotator`: `itemsOfDay(vocab, today, 20)` = the word of the day first, then a set fixed for the day; a new word
  every 10 s, paused while the mouse is over it, the tab is hidden, after any tap on the word, and from the start under
  `prefers-reduced-motion`; prev / pause-play / next buttons; the slide has a fixed min-height so the card never jumps). The six section cards carry an item count from the content files. Progress starts with
  an overview (`skillProgress`: items practiced at least once per skill, grammar included, `ProgressRing` + one bar per skill), then one
  compact "Chi tiết" stats card; from 1024px the page is two columns (`.progress-layout`: overview + week chart left,
  weak items, details and share right) and the reset button sits at the right of the storage note, not full width. Helpers are pure in `src/practice/today.ts`.
- "Lộ trình 4 tuần" (`PathCard` on Home, below the today card): `src/practice/path.ts` is pure and tested.
  `BASE_PATH` = 4 weeks of steps (`{ id, kind, topics }`: shadowing topics, scenario categories, interpret/message
  topics, numbers, meetings; labels in `vi.path.steps`, tested); `buildPath(role)` moves `ROLE_FIRST[role]` steps
  to week 1. A step's progress = items practiced at least once (same keys as `skillProgress`), capped at
  `STEP_TARGETS[kind]`. Only the start date is stored (`prefs.pathStart`); the week comes from `currentWeek`.
  Step links use `?topic=` (shadowing, interpret, messages), `?cat=` (scenarios) or `?mode=` (listening).
- Progress shows a 7-day bar chart of recording minutes (hidden with a short note when there are none) (`WeekChart`, one series: no legend, value labels
  only on today and the max, a tooltip per bar and an `sr-only` table).
- `compareAnswer` in `src/speaking/compare.ts` is pure and unit-tested: score is a
  character-level similarity (ignores spaces/punctuation), highlighting is per 어절; 2-3 words that equal one word once
  joined (한 가지 / 한가지) count as a match on both sides.
- Chromium headless has no mic or recognition: browser tests use
  `--use-fake-device-for-media-stream` and mock `webkitSpeechRecognition`/`speechSynthesis`.

## Quick find ("Cần nói gấp")

- Page `/find` (search-styled link under the Home hero, Home tab), `?q=` holds the query. `src/practice/search.ts` is
  pure and tested: `buildPhrases` collects every Korean line with a Vietnamese meaning (shadowing, interpret, scenario
  model answers, chat messages, grammar examples and levels, vocab words and examples; deduplicated by Korean),
  `searchPhrases` matches whole Vietnamese words without accents, weighted by rarity (IDF), ignoring common words
  (`STOPWORDS`) and with a few `SYNONYMS` (dời/lùi/hoãn…); a phrase needs 60% of the query weight. Hangul queries
  match the Korean text ignoring spaces. Results have a speak button and "Chép" (clipboard).

## Typing drill ("Luyện gõ tiếng Hàn")

- Page `/typing` (quick link on the Scenarios page, under the Hội thoại tab), modes via `?mode=`: `keys` (4 두벌식
  lessons in `KEY_LESSONS`, `src/typing/drills.ts`: home row, top row, bottom row, Shift; each lesson's words use only
  keys taught so far and every new key appears once, both tested), `words` (short Hangul vocab) and `chat` (shadowing
  lines and model chat lines ≤ 40 characters). Rounds of `ROUND_SIZE` (10) random lines.
- `src/typing/hangul.ts` is pure and tested: `keystrokes` (syllable → 두벌식 key presses; compound vowels/finals are
  two keys, ㄲㅆㅒㅖ one Shift key), `typingProgress` (per-character state; the last typed character may still be
  composing in the IME, so it is on track while its keystrokes prefix the rest of the target), `accuracy`,
  `keysPerMinute` (타수). `KoreanKeyboard` shows the key map with the next key (and Shift) highlighted; shown by
  default from 768px (phones already show their own keyboard).
- A finished line moves on with Space/Enter or "Câu tiếp"; Enter during composition waits for `compositionend`, and
  the field is cleared on a timeout so the IME can't commit a syllable into the next line.
- Results: `Progress.typing` (`{ best, recent }`, additive, older data reads empty) via `saveTypingRun`; `best` only
  counts rounds with ≥ 90% accuracy. Typing is not part of the daily plan or `planSteps`.

## Custom questions ("Bộ câu hỏi của tôi")

Spec: `docs/custom-questions.md` (implemented). The learner pastes their own interview questions.

- Routes: `/custom` (paste + preview, list, filter "chưa thuộc", export/import `.json`, delete) and
  `/custom/:id` (practice; `?weak=1` walks only the not-yet-learned questions). Entry card at the
  top of the Scenarios page.
- Input is `Q:` / `A:` / optional `VI:` blocks separated by blank lines. `parseCustomQuestions`
  (`src/custom/parse.ts`) is pure and returns items + per-block errors (messages in `vi.custom.errors`).
  A missing blank line between two questions is reported as `repeatedPrefix`, not guessed.
- Storage: `kp:custom:v1` = `{ version: 1, items: [{ id, q, a, vi?, createdAt }] }`, id `custom-<random>`,
  only through `src/storage/custom.ts`. Questions that differ only by case/spacing count as duplicates
  and are skipped on paste and import. Export/import use the same shape and `readCustomData` validation.
- Results are not stored with the questions: each scored attempt (voice or typed) is saved with
  `saveSpeakingAttempt({ mode: 'check', source: 'custom:<id>' })`. "Best score" and "chưa thuộc"
  (never scored, or best < `PASS_SCORE`) are derived from that history by `src/custom/score.ts`, so they
  only look at the last 300 attempts (the history cap).
- Practice reuses `VoiceAnswer` (recognition, or recording fallback with no score), a typed answer box,
  and `compareAnswer` + `ComparisonView`. The question and model answer are read by `speakKorean`, which
  falls back to the device voice because custom text has no pre-generated MP3.
- Not done (shown to the user as limits): natural-voice audio for custom text, AI correction of the
  learner's Korean, backend sync of the questions.

## localStorage conventions

- All access goes through `src/storage/`. Components never call `localStorage` directly.
- Use a single namespaced key prefix (`kp:`) and a **schema version**. Keys:
  `kp:progress:v1` (learning progress; `srs` and `daily` (per-day lines spoken, reviews, recording ms,
  daily-plan steps (`planSteps`, optional), ~400 days) were added later and default to `{}`), `kp:prefs:v1` (device preferences such as speech
  rate, `showPron`, `answerTimer`), `kp:backend:v1` (optional backend URL + access key), `kp:custom:v1` (the learner's own questions) and `kp:reports:v1` ("Báo câu sai" flags, `src/storage/reports.ts`). When the shape changes, write a migration instead of silently dropping user data;
  purely additive fields may instead default when missing (as `speaking` does).
- `kp:prefs:v1` also holds `profile` (`{ role, level, minutes }` or null), `onboarded`, `analytics`
  (default true), `installHintDismissed`, `pathStart` (YYYY-MM-DD or null), `listenRate` and `reminderTime`; missing fields default, so old prefs still load. Existing
  learners see the welcome once and can skip it.
- Wrap reads and writes in try/catch. The app must still work if storage is unavailable or
  contains corrupted data. In that case, fall back to empty progress.

## Code style

- **Simple and well-typed.** TypeScript `strict` mode on. No `any`; use `unknown` and narrow.
- Prefer plain React (hooks + context) over state libraries. Add a dependency only when it
  clearly pays for itself.
- Small, focused components. Prefer function components and named exports.
- No premature abstraction: this is a personal learning tool, not a platform.

## UI / mobile

- **Mobile-first.** The main use is practicing on a phone. Design for ~360px width first,
  then scale up.
- Layout: `.app` is `position: fixed`, sized by `--app-height` (= `window.innerHeight`, set in
  `src/viewport.ts`) because `100dvh` can exceed the visible area on iOS Chrome. `html`/`body`
  never scroll; only `.main` does. Don't reintroduce document scrolling or fixed/sticky bars.
- Touch targets are at least 44px. No hover-only interactions.
- Design system (top of `src/index.css`): use the CSS tokens (`--primary`, `--primary-soft`,
  `--accent-red`, `--font-mono`, `--surface*`, `--radius-sm/md/lg`, `--shadow-sm`/`--shadow`,
  `--focus-ring`, `--tone-<blue|teal|violet|red|amber|green>(-bg)`) instead of hard-coded colors; keep
  text/background pairs at WCAG AA. The light background is a warm "hanji" off-white; cards stay white.
  Each skill has a tone for its icon (`.card-icon--<tone>`): shadowing blue, listening teal, interpret violet,
  scenarios red, vocab/patterns amber, email green; reuse it wherever that skill is linked. The app
  is branded **KoDevTalk** (name in `vi.appName`, manifest, `index.html`) with a Korean-flag
  palette (flag blue `#0047a0`, navy, red accents). The icon (`public/favicon.svg`, PNGs in
  `public/icons/`, `public/og.jpg`) is 톡 in flag blue (Pretendard Black, converted to a path so it never depends on
  device fonts) + the red cursor on hanji off-white; `theme-color` matches the header. In the app the logo is the name in
  Hangul, no icon: `vi.appNameKo` (코데톡) with 톡 in `--primary`, a red `.type-cursor` and `kodevtalk` in `.mono`
  under it. The Home hero speaks the same voice (mono date, big Hangul line + cursor, no gradient or mascot);
  reuse these three ingredients (Hangul, mono, red cursor) rather than gradients or illustrations. The only artwork is the
  line-art covers on the six Home cards (`Illustration.tsx`: inline SVG, `currentColor` strokes in the skill tone, `.art-*`
  token fills, a red cursor in each, no text). Across the app:
  flat white cards with hairline borders (`--shadow-sm: none`, radii 8/10/14), a `// 쉐도잉`-style kicker above each
  top-level page title (`vi.kickers`, rendered by `Layout` for exact paths; pages that open with a back link
  (`KICKER_IN_PAGE`: `/weak`, `/speaking/free`) render `PageKicker` themselves between the link and the title), `.section-title` as a `// ` mono comment,
  progress bars as a solid fill ending in a red cursor (hidden at 0%), the active nav tab marked by a red bar, counts
  in mono (`.count-badge`, `.chip span`, `.skill-count`, `.path-step-count`, `.score`). No gradients. Done, empty and
  not-found screens use `StatusPanel` / `NotFound` (수고하셨습니다 / 아직 없습니다 / 찾을 수 없습니다 + red cursor, then the
  Vietnamese title/text/actions). Long card lists show `PAGE_SIZE` items with a "Xem thêm" button (scenarios). No emoji in UI strings.
- Desktop: hub and list pages (`WIDE_PAGES` in `Layout.tsx`: Home, Speaking, Scenarios, Grammar, Emails, Custom,
  Progress) widen to 1080px from 1024px (`.main-inner--wide`); practice pages keep an 800px reading column. Card lists
  (`.list--cards`) go two columns, `.chips--scroll` rows wrap from 768px, and Home splits into two columns from 1180px
  (`.home-layout`: hero, today, path, "Gợi ý cho bạn" and "Câu cứu nguy" left; weak items, words and the six cards right).
  Hub pages (`WIDE_PAGES`) end with `SiteFooter` (rendered by `Layout`): a short about (`vi.footer`), links to `/about` and
  Settings (+ feedback when set) and the YouTube button (`youtube` icon, `src/practice/social.ts`); three columns from 768px.
- Bottom nav has 5 tabs (a left sidebar from 1024px, CSS only) (Trang chủ, Nói & nghe, Hội thoại, Từ vựng, Tiến độ; `NAV` in `Layout.tsx`).
  Each tab also lights up for related pages (`also`: shadowing/patterns, custom/emails, grammar).
  Pages without a tab need an entry from Home or a tab page; don't add a sixth tab. Home keeps six entry cards
  (Shadowing, Luyện nghe, Phiên dịch, Hội thoại, Từ vựng, Email); everything else is reached from the tabs.
- Icons: use `<Icon name=… />` from `src/components/Icon.tsx` (inline Lucide paths, no icon
  dependency). Add new icons there; don't use emoji as UI icons in navigation or buttons.
- Use a font stack that renders Hangul well (e.g. `"Pretendard", "Noto Sans KR", system-ui`)
  and also covers Vietnamese diacritics.
- Respect `prefers-color-scheme` and `prefers-reduced-motion`.

## Commands

```bash
npm install
npm run dev        # Vite dev server
npm run build      # Type-check (tsc -b) + production build
npm run lint       # oxlint
npm test           # Vitest: SM-2, answer comparison, content validation
npm run check      # lint + test + build (Vercel's build command)
npm run tts        # Generate natural-voice MP3s for new content (pip install edge-tts; ffmpeg)

# Backend (optional)
cd backend && ./mvnw test
cd backend && ./mvnw spring-boot:run   # http://localhost:8080
```

Run `npm run check` before considering a change done.

Test files (`src/**/*.test.ts`) are type-checked by `tsconfig.node.json`, not
`tsconfig.app.json`.

## Review guide for every PR

The owner merges the PRs and a merge deploys straight to production, so a
PR must be reviewable in about ten minutes without reading every line. Every
PR description, and the closing chat summary of any code change, ends with a
**"Hướng dẫn review"** section, written in Vietnamese:

- **Tóm tắt** (3–4 lines): what the user saw, the root cause, and why this
  change fixes that cause. For a feature: what it does and why this approach
  over the obvious alternative.
- **Giả định của test**: the assumption the new tests encode. Tests written
  in the same PR come from the same understanding as the code, so green CI
  does not prove the requirement was understood; the owner checks this line.
- **Đọc file nào**: the one or two files holding the core logic, with the
  line range that matters, and which files can be skipped (docs, generated
  files, fixtures).
- **Rủi ro**: `thấp`, `trung bình` or `cao`, plus what could break. Anything
  in the high-risk list below is `cao`; say so in the first line of the PR
  description too.
- **Kiểm tra sau khi merge**: concrete steps in production and what the
  owner should see.
- **Câu hỏi tự kiểm tra**: 2–3 questions the owner should be able to answer
  before merging (about this change's behaviour, not trivia), with the
  answers inside a collapsed `<details>` block.

Keep it short and concrete; it replaces reading the whole diff, not the code
comments or the project docs.

High-risk (`cao`) here: anything under `src/storage/` or a change to a
stored shape (learner progress can be lost), progress import/sync, the
service worker and `version.json` update flow (a broken worker keeps serving
a stale app), `audioKey` and audio hosting, `src/api/client.ts`, and backend
auth, CORS or secrets. Post-merge checks usually name the page on
`https://kodevtalk.nhatlab.com`, on a phone where the change is about iOS
or audio.

## Deployment

- **Vercel**: `vercel.json` runs `npm run check` (so invalid content blocks a deploy),
  outputs `dist/`, rewrites client-side routes to `index.html` (not real files like `/data`,
  `/assets`, `/icons`, `sw.js`) and sets cache headers. Deploy steps are in README.md.
- **PWA / offline**: `pwaPlugin` in `vite.config.ts` writes `dist/sw.js` after each build
  with every built file in the precache list and a content-hash version. Navigations are
  network-first with an offline fallback to `index.html`, and other precached files are
  cache-first. Pages are split per route (`lazyPage` in `App.tsx`; only Home is in the main chunk), and the
  page chunks are in that precache list, so an installed app still opens every page offline. `Layout` wraps the
  page in `PageBoundary` (Suspense with the loading line + an error panel, keyed by path). A tab opened before a
  deploy imports chunk names the new deployment no longer serves: `lazyPage` then reloads once (time in
  sessionStorage `kp:chunk-reload`, not retried within 30 s, `src/reloadGuard.ts`) and otherwise shows the panel.
  The service worker is registered only in production builds
  (`src/registerSW.ts`). When a new worker takes over a page that already had one
  (`controllerchange`), `UpdateBanner` asks the user to reload; the app also calls
  `registration.update()` whenever it returns to the foreground. The service worker alone can miss a deploy (hard
  reload = no controller, or a worker that updated in the background), so the build also writes `dist/version.json`
  (`{ version }` = the same string as `__APP_VERSION__`; not precached, `no-store` in `vercel.json`). The app fetches it
  on load, on return to the foreground and in "check for updates", and shows the banner when it names another build. Settings shows the build
  (`__APP_VERSION__`, commit + build time from `vite.config.ts`) and a manual "check for updates"
  button (`checkForUpdate`). When adding new static file types or top-level public folders,
  update the rewrite exclusions in `vercel.json`.
- **Render (backend)**: `render.yaml` Blueprint, Docker, free plan. Expect cold starts and an
  ephemeral disk. Set `CORS_ALLOWED_ORIGINS` to the Vercel domain(s) and always set
  `APP_ACCESS_KEY`. Steps are in backend/README.md.
- No secrets in the frontend. Anything `VITE_*` is public.
- **Growth** (first run, stats, sharing):
  - `Welcome` (shown on Home until `onboarded`): intro with a "try one question" card (`TryQuestion`: a short real
    scenario turn picked by `tryTurns`, nothing saved, link into that scenario) and the YouTube link
    (`src/practice/social.ts`, also on About and the static pages), then role (`ROLES`: dev, brse, tester, office = works at a Korean
    company outside IT projects, interview) → TOPIK level → daily minutes.
    The level sets the model speed (0.8/0.9/1x); minutes scale the daily plan (`buildDailyPlan` `scale`
    = minutes / 5); the role picks the "Gợi ý cho bạn" card on Home.
  - Vercel Web Analytics (`@vercel/analytics`, `AppAnalytics` + `src/analytics.ts`): page views and a few
    named events (`onboarding`, `daily_done`, `install_hint`, `reminder`, `try_question`), no cookies, never recordings or learning
    content. Every send checks `prefs.analytics` (toggle + note in Settings). Enable "Web Analytics" in
    the Vercel project to receive data.
  - `InstallHint` on Home: native prompt where `beforeinstallprompt` exists (captured in `src/install.ts`),
    Share → Add to Home Screen steps on iOS; hidden when installed or closed.
  - Domain: production is `https://kodevtalk.nhatlab.com` (`DEFAULT_SITE_URL` in `src/practice/reminder.ts`, overridable with
    `VITE_SITE_URL`). The old `kodevtalk.vercel.app` keeps serving the app, never redirected (localStorage is per
    origin), and `DomainMoveBanner` there points to the new address with a backup button.
  - SEO (`src/seo/`): `Layout` sets `document.title` (`pageTitle`, strings in `vi.seo.titles` / `sectionTitles`) and the
    `<link rel="canonical">` (`canonicalUrl`, always `__SITE_URL__`, so the old vercel.app copy points at the real domain).
    `seoPlugin` in `vite.config.ts` emits `robots.txt`, `sitemap.xml` (`SITEMAP_ROUTES` + guide pages) and static guide
    pages built from `public/data` by `src/seo/pages.ts` (pure, tested): `/hoc/phong-van-it-tieng-han` = every
    `interview` scenario (question, hint, model answer + Vietnamese, link to `/scenarios/<id>`), grouped by
    `interviewGroup`; `/hoc/email-tieng-han-cong-viec` = every email (corrected email + the draft's mistakes, link to
    `/emails/<id>`); `/hoc/tin-nhan-slack-tieng-han` = every chat message grouped by `MESSAGE_TOPICS` (link to
    `/messages?topic=`); `/hoc/hoi-thoai-tieng-han` = hub of every scenario by category, and one page per scenario at
    `/hoc/hoi-thoai/<id>` (`buildScenarioPage`: each turn with anchor `#luot-N`, the choices with ✓/✗ and feedback, the
    model answer, a link to `/scenarios/<id>?turn=N`; own title, description and canonical; all listed in the sitemap).
    The short videos (repo kodevtalk-gen-video) link to these pages. They share one shell (`guidePage`) and link to each other. They exist because the SPA's content is fetched after load and search engines barely see it.
    `vercel.json` maps `/hoc/:slug` → `hoc/:slug.html` and `/hoc/hoi-thoai/:id` → `hoc/hoi-thoai/:id.html`; the service worker does not precache `hoc/`, `robots.txt`,
    `sitemap.xml`. Add a guide page = an entry in `GUIDE_PAGES` + a builder + a `files` entry in `seoPlugin`.
  - Link previews: Open Graph tags in `index.html` with the absolute `%SITE_URL%/og.jpg` (1200×630).
  - Daily reminder (`ReminderCard` in Settings, link from the Home today card until one is added): no push (a static
    site has no server, iOS allows Web Push only for Home Screen apps), the phone's calendar reminds instead.
    `src/practice/reminder.ts` (pure, tested) builds a daily repeating `.ics` (floating local time, `VALARM`) and a
    Google Calendar template link. The `.ics` files are static (`/reminder/HHMM.ics`, one per `REMINDER_TIMES`,
    emitted by `reminderPlugin` in `vite.config.ts`, also served in dev): iOS Safari only offers "Add to Calendar" for
    a real `text/calendar` response, not a blob. Not precached; the service worker leaves `/reminder/` alone.
    `prefs.reminderTime` only remembers the last time the learner opened (the calendar can't be read back).
  - Share card ("Chia sẻ tiến độ" on Progress, shown once there is any practice): `ShareCard` draws a 1080×1080 PNG on a
    canvas in the light brand palette (wordmark, streak, lines spoken, minutes, typing best or % practiced, site URL);
    numbers from `shareStats` (`src/practice/share.ts`, pure, tested). Web Share with the file where `navigator.canShare`
    allows it, otherwise a download link. Drawn on the device; nothing is uploaded.
  - `VITE_FEEDBACK_URL` (optional, e.g. a Google Form) shows a "Góp ý" link on Home, in Settings and on `/about`.
  - `/about` (`AboutPage`, "Giới thiệu & quyền riêng tư", linked from `SiteFooter` and from Settings): what the
    app is, who makes it, what happens to the learner's data (`vi.about.data`), credits; optional `VITE_CONTACT_EMAIL`.
    It is a personal, non-commercial project: no "Bộ Công Thương" badge (that needs a registered business and a
    notified sales website). **Keep `vi.about.data` true**: update it whenever the app sends data somewhere new.
