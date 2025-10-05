import React, { useState, useEffect } from 'react';
import LoginPage from './components/LoginPage';
import Dashboard from './components/Dashboard';
import CommitmentsPage from './components/CommitmentsPage';
import MeetingsPage from './components/MeetingsPage';
import CorrespondencesPage from './components/CorrespondencesPage';
import DirectivesPage from './components/DirectivesPage';
import LeadersPage from './components/LeadersPage';
import { getCurrentUser } from './utils/auth';

type Page = 'login' | 'dashboard' | 'commitments' | 'meetings' | 'correspondences' | 'directives' | 'leaders';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('login');

  useEffect(() => {
    const user = getCurrentUser();
    if (user) {
      setCurrentPage('dashboard');
    }
  }, []);

  const handleLogin = () => {
    setCurrentPage('dashboard');
  };

  const handleNavigate = (page: string) => {
    setCurrentPage(page as Page);
  };

  if (currentPage === 'login') {
    return <LoginPage onLogin={handleLogin} />;
  }

  switch (currentPage) {
    case 'dashboard':
      return <Dashboard onNavigate={handleNavigate} />;
    case 'commitments':
      return <CommitmentsPage onNavigate={handleNavigate} />;
    case 'meetings':
      return <MeetingsPage onNavigate={handleNavigate} />;
    case 'correspondences':
      return <CorrespondencesPage onNavigate={handleNavigate} />;
    case 'directives':
      return <DirectivesPage onNavigate={handleNavigate} />;
    case 'leaders':
      return <LeadersPage onNavigate={handleNavigate} />;
    default:
      return <Dashboard onNavigate={handleNavigate} />;
  }
}

export default App;