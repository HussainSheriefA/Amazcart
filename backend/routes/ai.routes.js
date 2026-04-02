const router = require('express').Router();
const products = require('../data/products.json');

// In-memory session store: sessionId -> { events: [], fatigueScore, metrics }
const sessionStore = {};

function getSession(sessionId) {
  if (!sessionStore[sessionId]) {
    sessionStore[sessionId] = {
      events: [],
      fatigueScore: 0,
      cognitiveLoad: 0,
      confidenceMeter: 100,
      adaptation: { level: 'low', showTop3: false, reduceClutter: false },
    };
  }
  return sessionStore[sessionId];
}

// AI Fatigue Score Engine
function calculateFatigue(events) {
  if (events.length === 0) return { score: 0, cognitiveLoad: 0, confidenceMeter: 100 };

  const counts = {};
  events.forEach(e => { counts[e.eventType] = (counts[e.eventType] || 0) + 1; });

  const scrollEvents = counts['scroll'] || 0;
  const filterChanges = counts['filter_change'] || 0;
  const productViews = counts['product_view'] || 0;
  const repeatedViews = counts['product_repeat_view'] || 0;
  const addRemoveCart = counts['add_remove_cart'] || 0;
  const searchEvents = counts['search'] || 0;

  // Weighted fatigue formula
  let score = 0;
  score += Math.min(scrollEvents * 1.5, 25);      // Heavy scrolling = fatigue
  score += Math.min(filterChanges * 4, 20);        // Filter indecision = high fatigue
  score += Math.min(productViews * 2, 20);         // Too many views = comparison fatigue
  score += Math.min(repeatedViews * 5, 15);        // Revisiting = decision difficulty
  score += Math.min(addRemoveCart * 6, 12);        // Cart oscillation = very fatigued
  score += Math.min(searchEvents * 2, 8);          // Re-searching = not finding what they want

  score = Math.min(Math.round(score), 100);

  const cognitiveLoad = Math.min(Math.round((filterChanges * 8 + productViews * 3 + repeatedViews * 10) / 2), 100);
  const confidenceMeter = Math.max(100 - score - (addRemoveCart * 5), 0);

  return { score, cognitiveLoad, confidenceMeter };
}

function getAdaptation(score) {
  if (score >= 75) return { level: 'critical', showTop3: true, reduceClutter: true };
  if (score >= 55) return { level: 'high', showTop3: true, reduceClutter: false };
  if (score >= 30) return { level: 'medium', showTop3: false, reduceClutter: false };
  return { level: 'low', showTop3: false, reduceClutter: false };
}

// Track behavioral event
router.post('/track', (req, res) => {
  const { sessionId, eventType, data } = req.body;
  if (!sessionId) return res.status(400).json({ message: 'sessionId required' });
  const session = getSession(sessionId);
  session.events.push({ eventType, data, ts: Date.now() });

  const { score, cognitiveLoad, confidenceMeter } = calculateFatigue(session.events);
  session.fatigueScore = score;
  session.cognitiveLoad = cognitiveLoad;
  session.confidenceMeter = confidenceMeter;
  session.adaptation = getAdaptation(score);

  res.json({
    fatigueScore: score,
    adaptation: session.adaptation,
    metrics: { cognitiveLoad, confidenceMeter },
  });
});

// Get current fatigue state
router.get('/fatigue/:sessionId', (req, res) => {
  const session = getSession(req.params.sessionId);
  res.json({
    fatigueScore: session.fatigueScore,
    adaptation: session.adaptation,
    metrics: { cognitiveLoad: session.cognitiveLoad, confidenceMeter: session.confidenceMeter },
    eventCount: session.events.length,
  });
});

// AI Top-3 recommendations (sorted by aiRecommendScore)
router.get('/recommendations/:sessionId', (req, res) => {
  const session = getSession(req.params.sessionId);
  // Find most viewed categories from session events
  const viewedProducts = session.events
    .filter(e => e.eventType === 'product_view')
    .map(e => e.data?.productId)
    .filter(Boolean);

  let top3 = products
    .sort((a, b) => b.aiRecommendScore - a.aiRecommendScore)
    .slice(0, 3);

  if (viewedProducts.length > 0) {
    // Try to match category of viewed products
    const viewedProduct = products.find(p => p.id === viewedProducts[viewedProducts.length - 1]);
    if (viewedProduct) {
      const sameCat = products
        .filter(p => p.category === viewedProduct.category)
        .sort((a, b) => b.aiRecommendScore - a.aiRecommendScore)
        .slice(0, 3);
      if (sameCat.length >= 2) top3 = sameCat;
    }
  }

  res.json({ top3, sessionFatigueScore: session.fatigueScore });
});

// Reset session
router.delete('/session/:sessionId', (req, res) => {
  delete sessionStore[req.params.sessionId];
  res.json({ message: 'Session reset' });
});

module.exports = router;
