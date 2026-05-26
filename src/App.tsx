import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import RiskExplorer from './pages/RiskExplorer';
import ActionCenter from './pages/ActionCenter';
import ProductIdeaForm from './pages/ProductIdeaForm';

function App() {
  return (
    <BrowserRouter>
      <div className="flex h-screen bg-pulse-bg">
        <Sidebar />
        <main className="flex-1 overflow-auto p-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/risk" element={<RiskExplorer />} />
            <Route path="/actions" element={<ActionCenter />} />
            <Route path="/product-idea" element={<ProductIdeaForm />} /> {/* New route */}
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;