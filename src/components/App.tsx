import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ThemeProvider } from 'styled-components'
import { tokens } from '../theme/tokens'
import { GlobalStyle } from '../theme/GlobalStyle'
import { AccessGate } from './AccessGate'
import { AccountSync } from './AccountSync'
import { HubPage } from './HubPage'
import { ImportPage } from './ImportPage'
import { Layout } from './Layout'
import { LearnPage } from './LearnPage'
import { LessonPage } from './LessonPage'
import { LicensesPage } from './LicensesPage'
import { DrillPage } from './DrillPage'
import { KeywordRedirect } from './KeywordRedirect'
import { LabPage } from './LabPage'
import { WriteSessionPage } from './WriteSessionPage'
import { WriteTrackPage } from './WriteTrackPage'
import { PrivacyPage } from './PrivacyPage'
import { ProgressPage } from './ProgressPage'
import { ProfilePage } from './ProfilePage'
import { ReminderSync } from './ReminderSync'
import { ReviewPage } from './ReviewPage'
import { SignInPage } from './SignInPage'
import { WelcomePage } from './WelcomePage'
import { ReferenceEntryPage } from './ReferenceEntryPage'
import { ReferencePage } from './ReferencePage'
import { TermsPage } from './TermsPage'

// HashRouter keeps deep links working on static hosting (GitHub Pages) without server rewrites.
export function App() {
  return (
    <ThemeProvider theme={tokens}>
      <GlobalStyle />
      <ReminderSync />
      <AccountSync />
      <HashRouter>
        <Routes>
          {/* Open to everyone: the first launch, signing in, and the legal pages. */}
          <Route path="welcome" element={<WelcomePage />} />
          <Route path="sign-in" element={<SignInPage />} />
          <Route path="level-check" element={<Navigate to="/path" replace />} />
          <Route element={<Layout />}>
            <Route path="licenses" element={<LicensesPage />} />
            <Route path="privacy" element={<PrivacyPage />} />
            <Route path="terms" element={<TermsPage />} />
          </Route>
          {/* Everything else: signed in, or a guest (AccessGate). */}
          <Route element={<AccessGate />}>
            {/* Lessons take the whole screen, without the sidebar or tabs. */}
            <Route path="learn/:lessonId" element={<LessonPage />} />
            <Route path="review" element={<ReviewPage />} />
            <Route path="labs/:labId" element={<LabPage />} />
            <Route path="practice/:id/drill" element={<DrillPage />} />
            <Route path="write/:set" element={<WriteSessionPage />} />
            <Route element={<Layout />}>
              <Route index element={<HubPage />} />
              <Route path="path" element={<LearnPage />} />
              <Route path="progress" element={<ProgressPage />} />
              <Route path="profile" element={<ProfilePage />} />
              <Route path="settings" element={<Navigate to="/profile" replace />} />
              <Route path="practice" element={<WriteTrackPage />} />
              <Route path="write" element={<Navigate to="/practice" replace />} />
              <Route path="practice/:id" element={<KeywordRedirect />} />
              <Route path="reference" element={<ReferencePage />} />
              <Route path="reference/:id" element={<ReferenceEntryPage />} />
              <Route path="import/:data" element={<ImportPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Route>
        </Routes>
      </HashRouter>
    </ThemeProvider>
  )
}
