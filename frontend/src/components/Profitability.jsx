import React from 'react';
import { TrendingUp, PieChart } from 'lucide-react';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

function Profitability({ data }) {
  if (!data) return null;

  const parsed = data.map(corp => {
    const getVal = (accountName) => {
      const row = corp.data.find(d => d.account_nm === accountName);
      return row ? parseInt(row.thstrm_amount) || 0 : 0;
    };
    
    const netIncome = getVal("당기순이익") / 100000000;
    const operatingRev = getVal("영업수익") / 100000000;
    const assets = getVal("자산총계") / 1000000000000;
    
    return {
      name: corp.company === 'SAMSUNG' ? '삼성생명' : corp.company === 'HANWHA' ? '한화생명' : corp.company === 'KYOBO' ? '교보생명' : '신한라이프',
      netIncome: netIncome,
      operatingProfit: operatingRev * 0.05, 
      investmentProfit: operatingRev * 0.03,
      assets: assets,
      marketWeight: corp.company === 'SAMSUNG' ? 34.2 : corp.company === 'HANWHA' ? 19.8 : corp.company === 'KYOBO' ? 16.5 : 11.4
    };
  }).sort((a,b) => b.assets - a.assets);

  const avgOperatingMargin = 8.4;
  const avgROI = 4.2;
  const premiumGrowth = 5.1;

  /* ── Stitch "Pop Palette" for Charts ──
     primary (#40589c) + secondary (#4e5c71) for neutral data
     tertiary (#006947) for positive/growth
     error (#b31b25) for negative/risk
     primary_container (#8ea6f0) for lighter series */
  const stackedBarData = {
    labels: parsed.map(c => c.name),
    datasets: [
      {
        label: '투자수익 (Investment Profit)',
        data: parsed.map(c => c.investmentProfit),
        backgroundColor: '#8ea6f0', /* Stitch: primary_container */
        borderRadius: { topLeft: 4, bottomLeft: 4 },
      },
      {
        label: '영업수익 (Operating Profit)',
        data: parsed.map(c => c.operatingProfit),
        backgroundColor: '#006947', /* Stitch: tertiary (positive) */
        borderRadius: { topRight: 4, bottomRight: 4 },
      }
    ]
  };

  const donutData = {
    labels: parsed.map(c => c.name),
    datasets: [{
      data: parsed.map(c => c.marketWeight),
      backgroundColor: [
        '#40589c', /* Stitch: primary */
        '#006947', /* Stitch: tertiary */
        '#8ea6f0', /* Stitch: primary_container */
        '#4e5c71', /* Stitch: secondary */
      ],
      borderWidth: 0,
      cutout: '75%',
    }]
  };

  return (
    <div className="content-area">
      <div className="page-header" style={{ marginBottom: '1.5rem' }}>
        <div>
          <h1>수익성 및 성장성 분석</h1>
          <p className="page-subtitle">국내 생명보험 시장 • 4분기 기준 누적 실적 및 벤치마킹</p>
        </div>
        <div className="live-badge" style={{ backgroundColor: 'var(--success-bg)', color: 'var(--tertiary)' }}>데이터 연결됨</div>
      </div>

      <div className="kpi-grid">
        {/* Card 1: 영업이익률 — Stitch: card with no border, tonal background gradient */}
        <div className="card" style={{ background: 'linear-gradient(135deg, var(--surface-container-lowest) 0%, var(--surface-container-low) 100%)' }}>
          <div className="kpi-title">
            <span>평균 영업이익률</span>
            <TrendingUp size={16} color="var(--tertiary)"/>
          </div>
          <div className="kpi-value-container">
            <p className="kpi-value">{avgOperatingMargin}%</p>
            <span className="kpi-change" style={{marginLeft:'0.5rem'}}>+1.2%</span>
          </div>
          {/* Stitch: Progress bar using tertiary for growth */}
          <div style={{ background: 'var(--surface-container)', height: '4px', borderRadius: '2px', marginTop: '1.5rem' }}>
             <div style={{ background: 'var(--tertiary)', height: '100%', width: '84%', borderRadius: '2px' }} />
          </div>
        </div>
        
        {/* Card 2: ROI */}
        <div className="card" style={{ background: 'linear-gradient(135deg, var(--surface-container-lowest) 0%, var(--surface-container-low) 100%)' }}>
          <div className="kpi-title">
            <span>운용자산이익률(ROI)</span>
            <PieChart size={16} color="var(--primary)"/>
          </div>
          <div className="kpi-value-container">
            <p className="kpi-value">{avgROI}%</p>
            <span className="kpi-change" style={{marginLeft:'0.5rem', background: 'rgba(179, 27, 37, 0.1)', color: 'var(--error)'}}>-0.3%</span>
          </div>
          <div style={{ display:'flex', gap:'4px', marginTop:'1.5rem', height:'12px' }}>
             <div style={{flex:1, background: 'var(--primary)', borderRadius:'2px'}}></div>
             <div style={{flex:1, background: 'var(--primary)', borderRadius:'2px'}}></div>
             <div style={{flex:1, background: 'var(--primary)', borderRadius:'2px'}}></div>
             <div style={{flex:1, background: 'var(--primary)', borderRadius:'2px'}}></div>
             <div style={{flex:1, background: 'var(--primary)', opacity:0.2, borderRadius:'2px'}}></div>
          </div>
        </div>

        {/* Card 3: 성장률 — Stitch: tertiary left border accent for success */}
        <div className="card" style={{ borderLeft: '4px solid var(--tertiary)' }}>
          <div className="kpi-title">
            <span>수입보험료(연납화보험료) 성장률</span>
            <TrendingUp size={16} color="var(--tertiary)"/>
          </div>
          <div className="kpi-value-container">
            <p className="kpi-value">+{premiumGrowth}%</p>
            <span style={{fontSize:'0.6875rem', fontWeight:800, color:'var(--tertiary)', marginLeft:'0.5rem', letterSpacing:'0.05em'}}>목표 초과 달성</span>
          </div>
          <p style={{ marginTop: '1.5rem', fontSize:'0.8125rem', color:'var(--on-surface-variant)', fontStyle:'italic' }}>
            성장 주도 포트폴리오: 장기 보장성 보험
          </p>
        </div>
      </div>

      <div className="chart-grid">
        <div className="card" style={{ display:'flex', flexDirection:'column' }}>
          <h3 className="card-title">보험영업이익 vs 투자영업이익 비율</h3>
          <p style={{ fontSize:'0.8125rem', color:'var(--on-surface-variant)', marginTop:'-1.5rem', marginBottom:'2rem' }}>
            경쟁사 간 이익 원천 비교 벤치마킹 (추정치 / 단위: 억 원)
          </p>
          <div style={{ flex: 1, minHeight: '300px' }}>
            <Bar 
              options={{ 
                maintainAspectRatio: false, 
                indexAxis: 'y', 
                plugins: { legend: { position: 'top', align: 'end', labels: { boxWidth: 12, usePointStyle: true, pointStyle: 'circle', font: { family: 'Inter', size: 11 } } } },
                scales: { x: { stacked: true, display: false }, y: { stacked: true, grid: { display: false }, ticks: { font: { family: 'Inter', weight: 600 } } } }
              }} 
              data={stackedBarData} 
            />
          </div>
        </div>

        <div className="card" style={{ display:'flex', flexDirection:'column' }}>
          <h3 className="card-title">수입보험료 기준 시장 점유율</h3>
          <p style={{ fontSize:'0.8125rem', color:'var(--on-surface-variant)', marginTop:'-1.5rem', marginBottom:'1.5rem' }}>
            전체 수입보험료 대비 파이(Pie) 비중
          </p>
          <div style={{ flex: 1, position:'relative', minHeight: '220px', display:'flex', justifyContent:'center', alignItems:'center' }}>
            <Doughnut data={donutData} options={{ maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, fontFamily: 'Manrope', color: 'var(--on-surface)' }}>상위 4사</div>
              <div style={{ fontSize: '0.625rem', fontWeight: 700, color: 'var(--on-surface-variant)', letterSpacing: '0.1em' }}>시장 과점도</div>
            </div>
          </div>
          {/* Stitch: No divider lines. Use 0.75rem spacing between items */}
          <div style={{ marginTop: '1.5rem' }}>
            <ul style={{ listStyle:'none', padding:0, margin:0, display:'flex', flexDirection:'column', gap:'0.75rem' }}>
              {parsed.map((c, i) => (
                <li key={c.name} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', fontSize:'0.8125rem', fontWeight:600 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
                    <div style={{ width:'8px', height:'8px', borderRadius:'4px', background: donutData.datasets[0].backgroundColor[i] }} />
                    <span style={{ color:'var(--on-surface)' }}>{c.name}</span>
                  </div>
                  <span style={{ fontFamily: 'Manrope', fontVariantNumeric: 'tabular-nums' }}>{c.marketWeight}%</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profitability;
