import { Navigate, Route, Routes } from 'react-router';
import { Layout } from './components/Layout';
import { NotFound } from './components/StatusPanel';
import { vi } from './i18n/vi';
import { lazyPage } from './lazyPage';
import { HomePage } from './pages/HomePage';

// Home is in the main chunk; every other page loads on first visit (src/lazyPage.ts).
const AboutPage = lazyPage(() => import('./pages/AboutPage'), 'AboutPage');
const AiRoleplayPage = lazyPage(() => import('./pages/AiRoleplayPage'), 'AiRoleplayPage');
const BasicLessonPage = lazyPage(() => import('./pages/BasicsPage'), 'BasicLessonPage');
const BasicsPage = lazyPage(() => import('./pages/BasicsPage'), 'BasicsPage');
const CustomPage = lazyPage(() => import('./pages/CustomPage'), 'CustomPage');
const CustomPracticePage = lazyPage(() => import('./pages/CustomPracticePage'), 'CustomPracticePage');
const DailyPage = lazyPage(() => import('./pages/DailyPage'), 'DailyPage');
const EmailExercisePage = lazyPage(() => import('./pages/EmailExercisePage'), 'EmailExercisePage');
const EmailsPage = lazyPage(() => import('./pages/EmailsPage'), 'EmailsPage');
const FindPage = lazyPage(() => import('./pages/FindPage'), 'FindPage');
const FlashcardsPage = lazyPage(() => import('./pages/FlashcardsPage'), 'FlashcardsPage');
const GrammarLessonPage = lazyPage(() => import('./pages/GrammarPage'), 'GrammarLessonPage');
const GrammarPage = lazyPage(() => import('./pages/GrammarPage'), 'GrammarPage');
const HangulLessonPage = lazyPage(() => import('./pages/HangulPage'), 'HangulLessonPage');
const HangulPage = lazyPage(() => import('./pages/HangulPage'), 'HangulPage');
const InterpretPage = lazyPage(() => import('./pages/InterpretPage'), 'InterpretPage');
const ListeningPage = lazyPage(() => import('./pages/ListeningPage'), 'ListeningPage');
const MessagesPage = lazyPage(() => import('./pages/MessagesPage'), 'MessagesPage');
const PassivePage = lazyPage(() => import('./pages/PassivePage'), 'PassivePage');
const PatternsPage = lazyPage(() => import('./pages/PatternsPage'), 'PatternsPage');
const ProgressPage = lazyPage(() => import('./pages/ProgressPage'), 'ProgressPage');
const ScenarioPlayerPage = lazyPage(() => import('./pages/ScenarioPlayerPage'), 'ScenarioPlayerPage');
const ScenariosPage = lazyPage(() => import('./pages/ScenariosPage'), 'ScenariosPage');
const SettingsPage = lazyPage(() => import('./pages/SettingsPage'), 'SettingsPage');
const ShadowingPage = lazyPage(() => import('./pages/ShadowingPage'), 'ShadowingPage');
const TypingPage = lazyPage(() => import('./pages/TypingPage'), 'TypingPage');
const WeakPage = lazyPage(() => import('./pages/WeakPage'), 'WeakPage');
const SpeakingFreePage = lazyPage(() => import('./pages/SpeakingPage'), 'SpeakingFreePage');
const SpeakingPage = lazyPage(() => import('./pages/SpeakingPage'), 'SpeakingPage');

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="scenarios" element={<ScenariosPage />} />
        <Route path="scenarios/:id" element={<ScenarioPlayerPage />} />
        <Route path="custom" element={<CustomPage />} />
        <Route path="custom/:id" element={<CustomPracticePage />} />
        <Route path="emails" element={<EmailsPage />} />
        <Route path="emails/:id" element={<EmailExercisePage />} />
        <Route path="messages" element={<MessagesPage />} />
        <Route path="typing" element={<TypingPage />} />
        <Route path="flashcards" element={<FlashcardsPage />} />
        <Route path="speaking" element={<SpeakingPage />} />
        <Route path="speaking/free" element={<SpeakingFreePage />} />
        <Route path="shadowing" element={<ShadowingPage />} />
        <Route path="patterns" element={<PatternsPage />} />
        <Route path="listening" element={<ListeningPage />} />
        <Route path="interpret" element={<InterpretPage />} />
        <Route path="passive" element={<PassivePage />} />
        <Route path="daily" element={<DailyPage />} />
        <Route path="find" element={<FindPage />} />
        <Route path="weak" element={<WeakPage />} />
        <Route path="basics" element={<BasicsPage />} />
        <Route path="basics/:id" element={<BasicLessonPage />} />
        <Route path="hangul" element={<HangulPage />} />
        <Route path="hangul/:id" element={<HangulLessonPage />} />
        <Route path="grammar" element={<GrammarPage />} />
        <Route path="grammar/:id" element={<GrammarLessonPage />} />
        {/* The K-pop songs section was replaced by grammar; keep old links working. */}
        <Route path="songs/*" element={<Navigate to="/grammar" replace />} />
        <Route path="progress" element={<ProgressPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="ai-roleplay" element={<AiRoleplayPage />} />
        <Route
          path="*"
          element={<NotFound to="/" label={vi.nav.home} />}
        />
      </Route>
    </Routes>
  );
}
