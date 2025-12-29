
import React, { useState, useEffect, useCallback } from 'react';
import { Page, User, AppState } from './types';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import ComplaintsLog from './pages/ComplaintsLog';
import Customers from './pages/Customers';
import CustomerProfile from './pages/CustomerProfile';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import LoginPage from './pages/LoginPage';
import NotificationToast from './components/NotificationToast';
import { MenuIcon, LogoutIcon } from './components/icons';

const App: React.FC = () => {
  const [activePage, setActivePage] = useState<Page>('dashboard');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [state, setState] = useState<AppState | null>(null);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const data = await window.electron.getInitialData();
      setState(data);
    } catch (error) {
      console.error("Failed to fetch data", error);
    }
  }, []);

  useEffect(() => {
    const savedUser = localStorage.getItem('last_user');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }
    fetchData();
  }, [fetchData]);

  const showNotification = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setNotification({ message, type });
  };

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('last_user', JSON.stringify(user));
    fetchData();
  };

  const handleLogout = () => {
    window.electron.auth.logout();
    setCurrentUser(null);
    localStorage.removeItem('last_user');
  };

  if (!state) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!currentUser) {
    return <LoginPage onLogin={handleLogin} />;
  }

  const renderPage = () => {
    if (selectedCustomerId) {
      const customer = state.customers.find(c => c.id === selectedCustomerId);
      if (customer) {
        return (
          <CustomerProfile 
            customer={customer}
            complaints={state.complaints.filter(c => c.customerId === customer.id)}
            branches={state.branches}
            onBack={() => setSelectedCustomerId(null)}
            onUpdateCustomer={() => fetchData()}
            onSaveImpression={() => fetchData()}
            systemSettings={state.systemSettings}
            currentUser={currentUser}
            showNotification={showNotification}
          />
        );
      }
    }

    switch (activePage) {
      case 'dashboard':
        return <Dashboard complaints={state.complaints} users={state.users} />;
      case 'complaints':
        return (
          <ComplaintsLog 
            complaints={state.complaints} 
            users={state.users} 
            customers={state.customers} 
            products={state.products}
            currentUser={currentUser}
            showNotification={showNotification}
            logUserAction={() => {}}
            onTriggerNotification={() => {}}
            onViewCustomer={setSelectedCustomerId}
            systemSettings={state.systemSettings}
          />
        );
      case 'customers':
        return <Customers customers={state.customers} currentUser={currentUser} onViewCustomer={setSelectedCustomerId} logUserAction={() => {}} showNotification={showNotification} />;
      case 'reports':
        return <Reports complaints={state.complaints} users={state.users} customers={state.customers} dailyInquiries={state.dailyInquiries} />;
      case 'settings':
        return <Settings currentUser={currentUser} users={state.users} customers={state.customers} complaints={state.complaints} branches={state.branches} setActivePage={setActivePage} systemSettings={state.systemSettings} logUserAction={() => {}} theme={state.theme} defaultTheme={state.theme} showNotification={showNotification} />;
      default:
        return <Dashboard complaints={state.complaints} users={state.users} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex font-sans" dir="rtl">
      {notification && (
        <NotificationToast 
          message={notification.message} 
          type={notification.type} 
          onClose={() => setNotification(null)} 
        />
      )}

      <Sidebar 
        activePage={activePage} 
        setActivePage={setActivePage} 
        currentUser={currentUser} 
        isOpen={isSidebarOpen} 
        setIsOpen={setIsSidebarOpen} 
      />

      <div className="flex-grow flex flex-col md:mr-64 transition-all duration-300">
        <header className="h-16 bg-white border-b flex items-center justify-between px-6 shadow-sm sticky top-0 z-30">
          <div className="flex items-center gap-4">
            {/* FIX: Changed Vue-style @click to React-style onClick */}
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="md:hidden p-2 text-gray-600">
              <MenuIcon className="w-6 h-6" />
            </button>
            <div className="text-right">
              <h2 className="font-bold text-gray-800">مرحباً، {currentUser.name}</h2>
              <p className="text-[10px] text-gray-400">{state.systemSettings.companyName}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="p-2 text-gray-400 hover:text-red-500">
            <LogoutIcon className="w-6 h-6" />
          </button>
        </header>

        <main className="p-4 md:p-8">
          {renderPage()}
        </main>
      </div>
    </div>
  );
};

export default App;
