require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { scanPerson } = require('./search');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'dolj-mig-api', ts: new Date().toISOString() });
});

// GET /api/scan?name=Aron+Larsson&address=Testgatan+1&city=Stockholm&pnr=9001011234
app.get('/api/scan', async (req, res) => {
  const { name, address, city, pnr } = req.query;
  if (!name || !city) {
    return res.status(400).json({ success: false, error: 'name och city krävs' });
  }
  try {
    const data = await scanPerson({ name, address, city, pnr });
    res.json({ success: true, ...data });
  } catch (err) {
    console.error('[scan error]', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/scan  { name, address, city, pnr }
app.post('/api/scan', async (req, res) => {
  const { name, address, city, pnr } = req.body || {};
  if (!name || !city) {
    return res.status(400).json({ success: false, error: 'name och city krävs' });
  }
  try {
    const data = await scanPerson({ name, address, city, pnr });
    res.json({ success: true, ...data });
  } catch (err) {
    console.error('[scan error]', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Dölj Mig API — port ${PORT}`);
  if (!process.env.GOOGLE_API_KEY) console.warn('⚠️  GOOGLE_API_KEY saknas i .env');
  if (!process.env.GOOGLE_CSE_ID)  console.warn('⚠️  GOOGLE_CSE_ID saknas i .env');
});
