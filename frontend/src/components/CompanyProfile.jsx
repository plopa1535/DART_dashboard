import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Download, FileText, Database } from 'lucide-react';

function CompanyProfile({ corpCode, corpName, globalSearch }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [statementType, setStatementType] = useState('ALL');
  
  const [year, setYear] = useState('2023');
  const [quarter, setQuarter] = useState('11011');

  useEffect(() => {
    setLoading(true);
    setError(false);
    setData([]);
    
    axios.get(`http://localhost:3001/api/company_all?corp_code=${corpCode}&year=${year}&reprt_code=${quarter}&fs_div=OFS`)
      .then(res => {
        if(res.data && res.data.data) {
          setData(res.data.data);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError(true);
        setLoading(false);
      });
  }, [corpCode, year, quarter]);

  if (loading) {
    return (
      <div className="content-area" style={{display:'flex', flexDirection:'column', justifyContent:'center', alignItems:'center', color:'var(--primary)', fontWeight:600}}>
        <div style={{ width: '40px', height: '40px', border: '3px solid var(--primary-transparent)', borderTop: '3px solid var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite', marginBottom: '1rem' }} />
        {corpName} 전체 재무제표(수백 건의 계정)를 DART API에서 받아오는 중입니다...
      </div>
    );
  }

  if (error) {
    return (
      <div className="content-area" style={{display:'flex', justifyContent:'center', alignItems:'center', color:'var(--error)', fontWeight:600}}>
        오류가 발생했습니다. DART API 응답 지연이거나 일일 트래픽 초과일 수 있습니다.
      </div>
    );
  }

  const filteredData = data.filter(item => {
    const matchesSearch = !globalSearch || (item.account_nm && item.account_nm.toLowerCase().includes(globalSearch.toLowerCase()));
    
    let matchesType = true;
    if (statementType !== 'ALL') {
      if (statementType === 'IS_그룹') {
        matchesType = item.sj_div === 'IS' || item.sj_div === 'CIS';
      } else {
        matchesType = item.sj_div === statementType;
      }
    }

    return matchesSearch && matchesType;
  }).sort((a, b) => parseInt(a.ord || 9999) - parseInt(b.ord || 9999));

  const handleExportCSV = () => {
    if (filteredData.length === 0) {
      alert("다운로드할 데이터가 없습니다.");
      return;
    }
    
    const BOM = '\uFEFF';
    let csvContent = "재무제표,계정과목,계정상세,당기금액,전기금액,전기대비증감\n";
    
    filteredData.forEach(row => {
      const sj = `"${(row.sj_nm || '').replace(/"/g, '""')}"`;
      const acc = `"${(row.account_nm || '').replace(/"/g, '""')}"`;
      const detail = `"${(row.account_detail && row.account_detail !== '-' ? row.account_detail : '').replace(/"/g, '""')}"`;
      const thstrm = parseInt(row.thstrm_amount) || 0;
      const frmtrm = parseInt(row.frmtrm_amount) || 0;
      const diff = thstrm - frmtrm;
      
      csvContent += `${sj},${acc},${detail},${thstrm},${frmtrm},${diff}\n`;
    });
    
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `${corpName}_전체재무제표_결산.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="content-area" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="page-header" style={{ marginBottom: '2rem' }}>
        <div>
          <h1>{corpName} 재무제표 검색</h1>
          <p className="page-subtitle">수천 건의 원천 재무제표 데이터를 즉각적으로 탐색합니다.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          
          <select 
            value={year} 
            onChange={e => setYear(e.target.value)}
            className="glass-select"
          >
            <option value="2025">2025년</option>
            <option value="2024">2024년</option>
            <option value="2023">2023년</option>
            <option value="2022">2022년</option>
            <option value="2021">2021년</option>
          </select>

          <select 
            value={quarter} 
            onChange={e => setQuarter(e.target.value)}
            className="glass-select"
            style={{ marginRight: '1rem' }}
          >
            <option value="11013">1분기 보고서</option>
            <option value="11012">반기 보고서 (2Q)</option>
            <option value="11014">3분기 보고서</option>
            <option value="11011">사업보고서 (결산)</option>
          </select>


          
          <button 
            onClick={handleExportCSV}
            className="btn-primary"
          >
            <Download size={16} /> Export CSV
          </button>
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden' }}>
        {/* Stitch: Tab pills in container with surface-container-lowest background */}
        <div style={{ padding: '1rem 0', display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1rem' }}>
           
           <div style={{ display: 'flex', gap: '0.25rem', background: 'var(--surface-container-low)', padding: '0.3rem', borderRadius: '9999px' }}>
              {['ALL', 'BS', 'IS_그룹', 'CF', 'SCE'].map(type => (
                <button
                  key={type}
                  className={`tab-pill ${statementType === type ? 'active' : ''}`}
                  onClick={() => setStatementType(type)}
                >
                  {type === 'ALL' ? '전체 보기' : 
                   type === 'BS' ? '재무상태표 (BS)' : 
                   type === 'IS_그룹' ? '손익계산서 (IS/CIS)' : 
                   type === 'CF' ? '현금흐름표 (CF)' : 
                   '자본변동표 (SCE)'}
                </button>
              ))}
           </div>
        </div>
        
        <div style={{ flex: 1, overflow: 'auto', paddingRight: '0.5rem' }}>
          <table>
            <thead>
              <tr>
                <th style={{ width: '15%' }}>재무제표 (서식)</th>
                <th style={{ width: '35%' }}>계정과목 (Account Name)</th>
                <th style={{ textAlign: 'right', width: '20%' }}>당기 금액 (원)</th>
                <th style={{ textAlign: 'right', width: '20%' }}>전기 금액 (원)</th>
                <th style={{ textAlign: 'right', width: '15%' }}>전기 대비 증감</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.length > 0 ? filteredData.map((row, i) => (
                <tr key={`${i}-${row.ord}`}>
                  <td style={{ fontWeight: 600, color: 'var(--on-surface-variant)' }}>{row.sj_nm || '-'}</td>
                  <td>
                    <div style={{display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600}}>
                      <div style={{ padding: '0.4rem', background: 'var(--surface-container-low)', borderRadius: '0.375rem' }}>
                        <FileText size={14} color="var(--primary)" />
                      </div>
                      {row.account_nm}
                    </div>
                    {row.account_detail && row.account_detail !== '-' && (
                      <div style={{ fontSize: '0.75rem', color: 'var(--on-surface-variant)', marginTop: '0.4rem', marginLeft: '2.1rem' }}>{row.account_detail}</div>
                    )}
                  </td>
                  {/* Stitch: Manrope Bold for financial numbers, tabular-nums */}
                  <td style={{ fontFamily: 'Manrope', fontWeight: 700, textAlign: 'right', color: 'var(--on-surface)', fontSize: '1rem', fontVariantNumeric: 'tabular-nums' }}>
                    {(parseInt(row.thstrm_amount) || 0).toLocaleString()} <span style={{fontSize: '0.6875rem', fontWeight: 500, color: 'var(--on-surface-variant)'}}>KRW</span>
                  </td>
                  <td style={{ fontFamily: 'Manrope', fontWeight: 600, textAlign: 'right', color: 'var(--on-surface-variant)', fontSize: '0.875rem', fontVariantNumeric: 'tabular-nums' }}>
                    {(parseInt(row.frmtrm_amount) || 0).toLocaleString()} <span style={{fontSize: '0.625rem', fontWeight: 500, color: 'var(--outline)'}}>KRW</span>
                  </td>
                  {(() => {
                    const curr = parseInt(row.thstrm_amount) || 0;
                    const prev = parseInt(row.frmtrm_amount) || 0;
                    const diff = curr - prev;
                    const color = diff > 0 ? '#16a34a' : diff < 0 ? '#dc2626' : 'var(--on-surface-variant)';
                    const prefix = diff > 0 ? '+' : '';
                    return (
                      <td style={{ fontFamily: 'Manrope', fontWeight: 700, textAlign: 'right', color, fontSize: '0.875rem', fontVariantNumeric: 'tabular-nums' }}>
                        {prefix}{diff.toLocaleString()} <span style={{fontSize: '0.625rem', fontWeight: 500, color: 'var(--outline)'}}>KRW</span>
                      </td>
                    );
                  })()}
                </tr>
              )) : (
                <tr>
                  <td colSpan="5" style={{ padding: '4rem', textAlign: 'center', color: 'var(--on-surface-variant)' }}>
                    <Database size={48} style={{ opacity: 0.3, margin: '0 auto 1rem auto', display: 'block' }} color="var(--primary)" />
                    선택하신 필터(재무제표 종류)에 해당하는 데이터가 없거나 검색 결과가 없습니다.<br/>(일부 기업은 개별재무제표가 연결재무제표로 대체되어 제공되지 않을 수 있습니다.)
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default CompanyProfile;
