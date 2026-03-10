import axios from 'axios';

const BASE = 'http://localhost:3000/api/stats';
const TOKEN = '2a84b682d962d3b50f170401a64a02ac8263cd07fbeca9d089da1bf777687b4a';

const headers = { Authorization: `Bearer ${TOKEN}` };

export async function fetchSignals() {
  const { data } = await axios.get(`${BASE}/signals`, { headers });
  return data;
}

export async function fetchActions() {
  const { data } = await axios.get(`${BASE}/actions`, { headers });
  return data;
}

export async function fetchScores() {
  const { data } = await axios.get(`${BASE}/scores`, { headers });
  return data;
}

export async function fetchTopIps() {
  const { data } = await axios.get(`${BASE}/top-ips`, { headers });
  return data;
}
