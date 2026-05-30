import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import RiskExplorer from './pages/RiskExplorer';
import ActionCenter from './pages/ActionCenter';
import ProductIdeaForm from './pages/ProductIdeaForm';
import Login from './pages/Login';
import { getCreds, clearCreds, SN_INSTANCE, type SnCreds } from './lib/auth';

function App() {
  const [creds, setCreds] = useState<SnCreds | null>(() => getCreds());

  if (!creds) {
    return <Login onLogin={(c) => setCreds(c)} />;
  }

  const handleLogout = () => {
    clearCreds();
    setCreds(null);
  };

  return (
    <BrowserRouter>
      <div className="flex h-screen bg-pulse-bg">
        <Sidebar instance={SN_INSTANCE} user={creds.user} onLogout={handleLogout} />
        <main className="flex-1 overflow-auto p-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/risk" element={<RiskExplorer />} />
            <Route path="/actions" element={<ActionCenter />} />
            <Route path="/product-idea" element={<ProductIdeaForm />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
