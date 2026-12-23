const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { 'Content-Type': 'application/json' }
});

function predictFloodRisk(readings = {}) {
  const water = Number(readings.water) || 0;
  const rain = Number(readings.rain) || 0;
  const blockage = Number(readings.blockage) || 0;
  const drainage = Number(readings.drainage) || 0;
  const flow = Number(readings.flow) || 0;
  const gas = Number(readings.gas) || 0;
  const floodScore = Math.round(Math.min(100, water * 0.37 + rain * 0.48 + blockage * 0.1 + drainage * 0.3 - Math.min(flow, 60) * 0.08));
  const score = Math.max(floodScore, gas);
  const risk = score >= 75 ? 'critical' : score >= 45 ? 'warning' : 'normal';
  const floodRisk = floodScore >= 75 ? 'critical' : floodScore >= 45 ? 'warning' : 'normal';
  const recommendation = (floodRisk === 'critical'
    ? 'Start controlled release now and dispatch a drain inspection team.'
    : floodRisk === 'warning'
      ? 'Prepare controlled release and inspect the filter within 30 minutes.'
      : 'Continue monitoring. Current drainage capacity is sufficient.')
    + (gas >= 75 ? ' Gas hazard detected: ventilate the drain area and send an inspection team.' : gas >= 50 ? ' Elevated drain gas: schedule an on-site inspection.' : '');
  return { risk, floodProbability: score, predictedWaterLevel: Math.min(100, Math.round(water + rain * 0.42 + drainage * 0.12 - flow * 0.08)), forecastMinutes: risk === 'critical' ? 10 : risk === 'warning' ? 25 : 60, recommendation, model: 'Smart Armour Live Sensor Risk Engine v1' };
}

const collections = new Set(['sensors', 'alerts', 'reports', 'feedback', 'contact']);

export default async (request) => {
  const url = new URL(request.url);
  const path = url.searchParams.get('path') || '';

  if (path === 'health') return json({ ok: true, runtime: 'netlify-function' });
  if (path === 'prediction' && request.method === 'POST') return json(predictFloodRisk(await request.json()));

  if (path === 'admin/dashboard') {
    const databaseUrl = process.env.FIREBASE_DATABASE_URL;
    if (!databaseUrl) return json({ error: 'FIREBASE_DATABASE_URL is not configured.' }, 503);
    const names = ['sensors', 'alerts', 'reports', 'feedback', 'contact'];
    const entries = await Promise.all(names.map(async name => [name, await (await fetch(`${databaseUrl}/${name}.json`)).json()]));
    return json(Object.fromEntries(entries));
  }

  if (!collections.has(path)) return json({ error: 'Route not found.' }, 404);
  const databaseUrl = process.env.FIREBASE_DATABASE_URL;
  if (!databaseUrl) return json({ error: 'FIREBASE_DATABASE_URL is not configured.' }, 503);

  const payload = request.method === 'GET' ? undefined : { ...(await request.json()), createdAt: new Date().toISOString() };
  const endpoint = path === 'sensors' ? `${databaseUrl}/sensors/current.json` : `${databaseUrl}/${path}.json`;
  const response = await fetch(endpoint, {
    method: request.method === 'GET' ? 'GET' : path === 'sensors' ? 'PUT' : 'POST',
    headers: payload ? { 'Content-Type': 'application/json' } : undefined,
    body: payload ? JSON.stringify(payload) : undefined
  });
  const data = await response.json();
  return json(data, response.ok ? 200 : response.status);
};
