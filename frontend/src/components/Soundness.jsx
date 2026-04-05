import React from 'react';
import { ShieldAlert, Activity, AlertTriangle } from 'lucide-react';
import { Doughnut, Radar } from 'react-chartjs-2';
import {
  Chart as ChartJS, RadialLinearScale, ArcElement, PointElement, LineElement, Filler, Tooltip, Legend
} from 'chart.js';

ChartJS.register(RadialLinearScale, ArcElement, PointElement, LineElement, Filler, Tooltip, Legend);

function Soundness({ data }) {
  if (!data) return null;

  const parsed = data.map(corp => {
    const getVal = (accountName) => {
      const row = corp.data.find(d => d.account_nm === accountName);
      return row ? parseInt(row.thstrm_amount) || 0 : 0;
    };
    
    const rawAssets = getVal("자산총계");
    const rawDebt = getVal("부채총계");
    const rawEquity = getVal("자본총계");
    
    const kIcsMock = corp.company === 'SAMSUNG' ? 220 : corp.company === 'HANWHA' ? 175 : corp.company === 'KYOBO' ? 180 : 205;

    return {
      name: corp.company === 'SAMSUNG' ? '삼성생명' : corp.company === 'HANWHA' ? '한화생명' : corp.company === 'KYOBO' ? '교보생명' : '신한라이프',
      assets: rawAssets / 1000000000000, 
      debt: rawDebt / 1000000000000,
      equity: rawEquity / 1000000000000,
      kIcs: kIcsMock
    };
  });

  /* ── Stitch Pop Palette for Radar Chart ──
     primary (#40589c) for main dataset
     outline_variant (#acadad) for industry average */
  const radarData = {
    labels: ['자본적정성', '자산건전성', '경영관리기법', '수익성', '유동성'],
    datasets: [
      {
        label: '삼성생명 (Samsung Life)',
        data: [95, 88, 90, 85, 92],
        backgroundColor: 'rgba(64, 88, 156, 0.15)', /* primary at 15% */
        borderColor: '#40589c', /* Stitch: primary */
        borderWidth: 2,
      },
      {
        label: '업계 평균 (Industry Avg)',
        data: [80, 82, 75, 78, 85],
        backgroundColor: 'rgba(172, 173, 173, 0.1)', /* outline_variant at 10% */
        borderColor: '#acadad', /* Stitch: outline_variant */
        borderWidth: 2,
        borderDash: [5, 5]
      }
    ]
  };

  /* ── Stitch Gauge Colors ──
     >200%: primary (#40589c) — strong compliance
     >150%: tertiary (#006947) — adequate
     <150%: error (#b31b25) — risk */
  const getGaugeData = (value) => ({
    datasets: [{
      data: [value, Math.max(0, 300 - value)],
      backgroundColor: [
        value > 200 ? '#40589c' : value > 150 ? '#006947' : '#b31b25',
        '#f0f1f1' /* Stitch: surface-container-low */
      ],
      borderWidth: 0,
      circumference: 180,
      rotation: 270,
    }]
  });

  return (
    <div className="content-area">
      <div className="page-header" style={{ marginBottom: '1.5rem' }}>
        <div>
          <h1>재무 건전성 및 리스크 분석</h1>
          <p className="page-subtitle">신지급여력제도(K-ICS) 자본 적정성 및 부채 관리 평가표</p>
        </div>
        <div className="live-badge" style={{ backgroundColor: 'var(--success-bg)', color: 'var(--tertiary)' }}>데이터 연결됨</div>
      </div>

      <div className="kpi-grid">
        <div className="card" style={{ background: 'linear-gradient(135deg, var(--surface-container-lowest) 0%, var(--surface-container-low) 100%)' }}>
          <div className="kpi-title">
            <span>업계 1위 K-ICS (삼성생명)</span>
            <ShieldAlert size={16} color="var(--primary)"/>
          </div>
          <div className="kpi-value-container">
            <p className="kpi-value">220.0%</p>
          </div>
          <p style={{ marginTop: '1.5rem', fontSize:'0.8125rem', color:'var(--on-surface-variant)' }}>규제 최소 기준인 100%를 안정적으로 초과 상회 중입니다.</p>
        </div>
        
        <div className="card">
          <div className="kpi-title">
            <span>상위 4개사 평균 부채비율</span>
            <Activity size={16} color="var(--on-surface)"/>
          </div>
          <div className="kpi-value-container">
            <p className="kpi-value">{(parsed.reduce((sum,c)=>sum+c.debt, 0) / parsed.reduce((sum,c)=>sum+c.equity, 0)).toFixed(1)}x</p>
          </div>
          <p style={{ marginTop: '1.5rem', fontSize:'0.8125rem', color:'var(--on-surface-variant)' }}>초대형 보험사 전반적으로 안정적인 레버리지를 유지하고 있습니다.</p>
        </div>

        {/* Stitch: error left border accent for risk indicators */}
        <div className="card" style={{ borderLeft: '4px solid var(--error)' }}>
          <div className="kpi-title">
            <span>유동성 위기 경보 지수</span>
            <AlertTriangle size={16} color="var(--error)"/>
          </div>
          <div className="kpi-value-container">
            <p className="kpi-value" style={{color: 'var(--error)'}}>위험 낮음</p>
          </div>
          <p style={{ marginTop: '1.5rem', fontSize:'0.8125rem', color:'var(--on-surface-variant)' }}>모든 보험사가 충분한 단기 유동성 자산을 확보 중입니다.</p>
        </div>
      </div>

      <div className="chart-grid">
        <div className="card" style={{ display:'flex', flexDirection:'column' }}>
          <h3 className="card-title">K-ICS 요구 자본비율 (추정치 / 규제기준 100% 임계점 대비)</h3>
          <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '2rem', marginTop: '1rem', paddingBottom: '1rem' }}>
            {parsed.map(c => (
              <div key={c.name} style={{ textAlign: 'center', position: 'relative' }}>
                <div style={{ height: '120px' }}>
                  <Doughnut data={getGaugeData(c.kIcs)} options={{ maintainAspectRatio: false, plugins: { tooltip: {enabled: false} } }} />
                </div>
                <div style={{ marginTop: '-40px' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800, fontFamily: 'Manrope', color: 'var(--on-surface)', fontVariantNumeric: 'tabular-nums' }}>{c.kIcs}%</div>
                  <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--on-surface-variant)' }}>{c.name}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card" style={{ display:'flex', flexDirection:'column' }}>
          <h3 className="card-title">방사형 CAMELS 리스크 평가 진단</h3>
          <div style={{ flex: 1, position:'relative', minHeight: '250px' }}>
             <Radar 
               data={radarData} 
               options={{ 
                 maintainAspectRatio: false, 
                 scales: { 
                   r: { 
                     angleLines: { display: true, color: 'var(--surface-container)' }, 
                     grid: { color: 'var(--surface-container)' },
                     suggestedMin: 50, 
                     suggestedMax: 100,
                     ticks: { font: { family: 'Inter', size: 10 } },
                     pointLabels: { font: { family: 'Inter', size: 11, weight: 600 } }
                   } 
                 },
                 plugins: {
                   legend: { labels: { font: { family: 'Inter', size: 11 }, usePointStyle: true, pointStyle: 'circle' } }
                 }
               }} 
             />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Soundness;
