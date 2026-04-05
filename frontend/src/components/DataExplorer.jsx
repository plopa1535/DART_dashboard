import React, { useState } from 'react';
import { Search, Download, Filter } from 'lucide-react';

function DataExplorer({ data }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCorp, setSelectedCorp] = useState('ALL');

  if (!data) return null;

  let rawRows = [];
  data.forEach(corp => {
    const corpName = corp.company === 'SAMSUNG' ? '삼성생명' : corp.company === 'HANWHA' ? '한화생명' : corp.company === 'KYOBO' ? '교보생명' : '신한라이프';
    
    corp.data.forEach(item => {
      rawRows.push({
        id: `${corp.company}-${item.account_nm}`,
        corpName: corpName,
        accountName: item.account_nm,
        value: parseInt(item.thstrm_amount) || 0,
        currency: item.currency || 'KRW',
        ord: item.ord || '-'
      });
    });
  });

  const filteredRows = rawRows.filter(row => {
    const matchesSearch = row.accountName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCorp = selectedCorp === 'ALL' || row.corpName === selectedCorp;
    return matchesSearch && matchesCorp;
  });

  return (
    <div className="content-area" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="page-header" style={{ marginBottom: '1.5rem' }}>
        <div>
          <h1>원천 데이터 종합 탐색</h1>
          <p className="page-subtitle">DART 오픈 API 원천 재무제표 직접 쿼리 (2023 회계연도 기준)</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn-secondary">
            <Filter size={16} /> 특수 필터
          </button>
          <button className="btn-primary">
            <Download size={16} /> CSV로 내보내기
          </button>
        </div>
      </div>

      {/* Stitch: Card component — no border, surface-container-lowest, md roundness */}
      <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden' }}>
        {/* Stitch: Toolbar uses tonal shift instead of border-bottom */}
        <div style={{ padding: '1rem 1.5rem', background: 'var(--surface-container-low)', display: 'flex', gap: '1rem', alignItems: 'center' }}>
           <div className="search-bar" style={{ width: '300px' }}>
             <Search size={16} color="var(--on-surface-variant)" />
             <input type="text" placeholder="계정과목 부분 검색 (예: 순이익)..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
           </div>
           
           <select 
              value={selectedCorp} 
              onChange={e => setSelectedCorp(e.target.value)}
              className="glass-select"
            >
             <option value="ALL">전체 회사 조회</option>
             <option value="삼성생명">삼성생명</option>
             <option value="한화생명">한화생명</option>
             <option value="교보생명">교보생명</option>
             <option value="신한라이프">신한라이프</option>
           </select>
        </div>
        
        <div style={{ flex: 1, overflow: 'auto' }}>
          {/* Stitch: No row divider lines, use alternating tints */}
          <table style={{ borderSpacing: '0 0.375rem' }}>
            <thead>
              <tr>
                <th style={{ padding: '1rem 1.5rem' }}>회사명 (보험사명)</th>
                <th style={{ padding: '1rem 1.5rem' }}>재무상태표 계정과목 (Account Name)</th>
                <th style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>최종 공시 금액 (원)</th>
                <th style={{ padding: '1rem 1.5rem' }}>표시 순서</th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.length > 0 ? filteredRows.map((row, i) => (
                <tr key={i} style={{ 
                  background: i % 2 === 0 ? 'var(--surface-container-lowest)' : 'var(--surface-container-low)'
                }}>
                  <td style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--primary)' }}>{row.corpName}</td>
                  <td style={{ padding: '1rem 1.5rem', color: 'var(--on-surface)' }}>{row.accountName}</td>
                  <td style={{ padding: '1rem 1.5rem', fontFamily: 'Manrope', fontWeight: 600, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{row.value.toLocaleString()}</td>
                  <td style={{ padding: '1rem 1.5rem', color: 'var(--on-surface-variant)' }}>{row.ord}</td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="4" style={{ padding: '2rem', textAlign: 'center', color: 'var(--on-surface-variant)' }}>선택하신 검색어 및 필터 조건에 해당하는 재무 기록이 없습니다.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default DataExplorer;
