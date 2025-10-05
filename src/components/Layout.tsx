import React, { ReactNode } from 'react';
import { User, LogOut, Menu } from 'lucide-react';
import { getCurrentUser, logout } from '../utils/auth';

interface LayoutProps {
  children: ReactNode;
  title: string;
  onNavigate?: (page: string) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, title, onNavigate }) => {
  const currentUser = getCurrentUser();

  const handleLogout = () => {
    logout();
    if (onNavigate) {
      onNavigate('login');
    }
  };

  const navigationItems = [
    { id: 'dashboard', label: 'الرئيسية' },
    { id: 'commitments', label: 'الالتزامات' },
    { id: 'meetings', label: 'المقابلات' },
    { id: 'correspondences', label: 'المكاتبات' },
    { id: 'directives', label: 'التوجيهات' },
    { id: 'leaders', label: 'القادة' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <nav className="bg-white shadow-lg border-b-4 border-green-600">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4 rtl:space-x-reverse">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-gradient-to-r from-green-600 to-blue-600 rounded-full flex items-center justify-center">
                  <Menu className="w-6 h-6 text-white" />
                </div>
                <h1 className="mr-3 text-xl font-bold text-gray-800">منظومة العمل اليومي</h1>
              </div>
            </div>
            
            <div className="flex items-center space-x-4 rtl:space-x-reverse">
              <div className="flex items-center space-x-2 rtl:space-x-reverse text-gray-600">
                <User className="w-5 h-5" />
                <span className="text-sm font-medium">{currentUser?.name}</span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-1 rtl:space-x-reverse px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>تسجيل خروج</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {onNavigate && (
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto">
            <div className="flex space-x-1 rtl:space-x-reverse overflow-x-auto p-2">
              {navigationItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-green-600 hover:bg-green-50 rounded-lg transition-all whitespace-nowrap"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="mb-6">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">{title}</h2>
          <div className="h-1 w-20 bg-gradient-to-r from-green-600 to-blue-600 rounded-full"></div>
        </div>
        {children}
      </main>
    </div>
  );
};

export default Layout;