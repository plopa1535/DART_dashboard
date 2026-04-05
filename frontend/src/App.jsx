import React, { useState } from 'react';
import { Search, LayoutDashboard } from 'lucide-react';
import CompanyProfile from './components/CompanyProfile';
import './index.css';

function App() {
  const [activeTab, setActiveTab] = useState('00126256');
  const [globalSearch, setGlobalSearch] = useState('');
  
  const COMPANIES = [
    { name: '삼성생명', code: '00126256' },
    { name: '한화생명', code: '00113058' },
    { name: '교보생명', code: '00112882' },
    { name: '신한라이프', code: '00137517' }
  ];

  const getCorpName = (code) => {
    const corp = COMPANIES.find(c => c.code === code);
    return corp ? corp.name : '';
  };

  return (
    <div className="dashboard-container">
      {/* Floating Sidebar — Stitch: No-Line Rule, tonal shift only */}
      <div className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-title">
            <div style={{ width: '32px', height: '32px', borderRadius: '0.375rem', background: 'var(--primary-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--on-primary)' }}>
              <LayoutDashboard size={18} />
            </div>
            DART <span style={{ color: 'var(--primary)' }}>Hub</span>
          </div>
        </div>
        <div className="nav-menu">
          <div style={{ fontSize: '0.6875rem', color: 'var(--on-surface-variant)', fontWeight: 700, padding: '0 1rem', marginBottom: '0.5rem', marginTop: '1rem', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
            Life Insurance
          </div>
          {COMPANIES.map(corp => (
            <button 
              key={corp.code}
              className={`nav-item ${activeTab === corp.code ? 'active' : ''}`} 
              onClick={() => setActiveTab(corp.code)}
            >
              <div className="status-dot" style={{ 
                width: '8px', 
                height: '8px', 
                borderRadius: '50%', 
                backgroundColor: activeTab === corp.code ? 'white' : 'transparent',
                border: activeTab === corp.code ? 'none' : '2px solid var(--outline-variant)',
              }} />
              {corp.name}
            </button>
          ))}
        </div>
        <div style={{ marginTop: 'auto', padding: '1.5rem', textAlign: 'center', fontSize: '0.75rem', color: 'var(--on-surface-variant)' }}>
          Powered by Stitch MCP &<br/>OpenDART API
        </div>
      </div>
      
      {/* Main Glass Canvas — Stitch Glassmorphism */}
      <div className="main-content">
        <div className="topbar">
          <div className="search-bar">
            <Search size={18} color="var(--primary)" />
            <input type="text" placeholder="통합 계정과목명 검색 (예: 자본금)..." value={globalSearch} onChange={e => setGlobalSearch(e.target.value)} />
          </div>

        </div>
        
        {/* Company Dashboard Inject */}
        <CompanyProfile corpCode={activeTab} corpName={getCorpName(activeTab)} globalSearch={globalSearch} />
        
      </div>
    </div>
  );
}

export default App;
