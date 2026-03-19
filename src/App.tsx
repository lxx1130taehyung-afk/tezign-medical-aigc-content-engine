/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { ContentGeneration } from './pages/ContentGeneration';
import { ComplianceAuditDemo } from './pages/ComplianceAuditDemo';
import { LandingPage } from './pages/LandingPage';
import { LanguageProvider } from './contexts/LanguageContext';

export default function App() {
  return (
    <LanguageProvider>
      <AppShell />
    </LanguageProvider>
  );
}

function AppShell() {
  const [route, setRoute] = useState<'landing' | 'content' | 'audit' | 'library'>('landing');

  if (route === 'landing') {
    return <LandingPage onNavigate={setRoute} />;
  }

  if (route === 'audit') {
    return <ComplianceAuditDemo />;
  }

  // `library` currently routes to the main app shell; can be specialized later.
  return <ContentGeneration />;
}
