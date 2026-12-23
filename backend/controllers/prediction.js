// Explainable first-stage predictor. Replace weights with a trained model when history is available.
export function predictFloodRisk(readings = {}) {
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
  const predictedWaterLevel = Math.min(100, Math.round(water + rain * 0.42 + drainage * 0.12 - flow * 0.08));
  const forecastMinutes = risk === 'critical' ? 10 : risk === 'warning' ? 25 : 60;
  const baseRecommendation = floodRisk === 'critical'
    ? 'Start controlled release now and dispatch a drain inspection team.'
    : floodRisk === 'warning'
      ? 'Prepare controlled release and inspect the filter within 30 minutes.'
      : 'Continue monitoring. Current drainage capacity is sufficient.';
  const gasRecommendation = gas >= 75 ? ' Gas hazard detected: ventilate the drain area and send an inspection team.' : gas >= 50 ? ' Elevated drain gas: schedule an on-site inspection.' : '';
  return { risk, floodProbability: score, predictedWaterLevel, forecastMinutes, recommendation: baseRecommendation + gasRecommendation, model: 'Smart Armour Live Sensor Risk Engine v1' };
}
