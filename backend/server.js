const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
app.use(cors());
app.use(express.json());

const DART_API_KEY = "cab55bc55fe7483099eddb56af81d89360ba34f5";
const PORT = 3001;

// 회사 코드 매핑
const CORPORATIONS = {
  SAMSUNG: "00126256",
  HANWHA: "00113058",
  KYOBO: "00112882",
  SHINHAN: "00137517"
};

// 재무제표 주요계정 (단일회사)
app.get('/api/financials', async (req, res) => {
  try {
    const { corp_code, bsns_year, reprt_code } = req.query;
    if (!corp_code || !bsns_year || !reprt_code) {
      return res.status(400).json({ error: 'Missing parameters' });
    }

    const url = `https://opendart.fss.or.kr/api/fnlttSinglAcnt.json?crtfc_key=${DART_API_KEY}&corp_code=${corp_code}&bsns_year=${bsns_year}&reprt_code=${reprt_code}`;
    
    const response = await axios.get(url);
    res.json(response.data);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch from DART API' });
  }
});

// 전체 4개사 주요 데이터 한 번에 가져오기
app.get('/api/dashboard', async (req, res) => {
  try {
    const year = req.query.year || "2023";
    const reportCode = "11011"; // 사업보고서

    const promises = Object.entries(CORPORATIONS).map(async ([name, code]) => {
      const url = `https://opendart.fss.or.kr/api/fnlttSinglAcnt.json?crtfc_key=${DART_API_KEY}&corp_code=${code}&bsns_year=${year}&reprt_code=${reportCode}`;
      const response = await axios.get(url);
      return { company: name, code: code, data: response.data.list || [] };
    });

    const results = await Promise.all(promises);
    res.json(results);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

// 단일회사의 "전체 재무제표" 정보 (수많은 raw data) 가져오기
app.get('/api/company_all', async (req, res) => {
  try {
    const { corp_code, year, fs_div, reprt_code } = req.query;
    if (!corp_code) return res.status(400).json({ error: 'corp_code is required' });
    
    const bsns_year = year || "2023";
    const reportCode = reprt_code || "11011"; // 11013(1분기), 11012(반기/2Q), 11014(3분기), 11011(사업/4Q)
    const div = fs_div || "OFS"; // OFS: 개별, CFS: 연결

    const url = `https://opendart.fss.or.kr/api/fnlttSinglAcntAll.json?crtfc_key=${DART_API_KEY}&corp_code=${corp_code}&bsns_year=${bsns_year}&reprt_code=${reportCode}&fs_div=${div}`;
    
    // axios 요청에 타임아웃을 둠 (DART API가 데이터 양이 많아 오래 걸릴 수 있음)
    const response = await axios.get(url, { timeout: 30000 });
    
    res.json({
      corp_code: corp_code,
      data: response.data.list || [],
      status: response.data.status,
      message: response.data.message
    });
  } catch (error) {
    console.error("DART API Error details:", error.response ? error.response.data : error.message);
    res.status(500).json({ error: 'Failed to fetch full financial data from DART API' });
  }
});

app.listen(PORT, () => {
  console.log(`Backend proxy server running on http://localhost:${PORT}`);
});
