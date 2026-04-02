import React, { createContext, useContext, useState, useRef, useCallback } from 'react';
import api from '../utils/api';

const AIContext = createContext();

function genSessionId() {
  return 'sess_' + Math.random().toString(36).slice(2) + Date.now();
}

export function AIProvider({ children }) {
  const [fatigueScore, setFatigueScore] = useState(0);
  const [adaptation, setAdaptation] = useState({ level: 'low', showTop3: false, reduceClutter: false });
  const [cognitiveLoad, setCognitiveLoad] = useState(0);
  const [confidenceMeter, setConfidenceMeter] = useState(100);
  const [showFatigueAlert, setShowFatigueAlert] = useState(false);
  const [top3, setTop3] = useState([]);
  const sessionId = useRef(genSessionId());
  const trackQueue = useRef([]);
  const flushTimer = useRef(null);
  const alertShownAt = useRef(0);

  const flush = useCallback(async () => {
    if (trackQueue.current.length === 0) return;
    const events = trackQueue.current.splice(0);
    try {
      const lastEvent = events[events.length - 1];
      const res = await api.post('/ai/track', {
        sessionId: sessionId.current,
        eventType: lastEvent.eventType,
        data: lastEvent.data,
      });
      if (res.fatigueScore !== undefined) {
        setFatigueScore(res.fatigueScore);
        setAdaptation(res.adaptation);
        setCognitiveLoad(res.metrics?.cognitiveLoad || 0);
        setConfidenceMeter(res.metrics?.confidenceMeter || 100);
        if (res.fatigueScore >= 55 && Date.now() - alertShownAt.current > 30000) {
          setShowFatigueAlert(true);
          alertShownAt.current = Date.now();
        }
      }
    } catch (e) { /* silent fail */ }
  }, []);

  const track = useCallback((eventType, data = {}) => {
    trackQueue.current.push({ eventType, data, ts: Date.now() });
    clearTimeout(flushTimer.current);
    flushTimer.current = setTimeout(flush, 1500);
  }, [flush]);

  const fetchFatigue = useCallback(async () => {
    try {
      const res = await api.get(`/ai/fatigue/${sessionId.current}`);
      setFatigueScore(res.fatigueScore);
      setAdaptation(res.adaptation);
      setCognitiveLoad(res.metrics?.cognitiveLoad || 0);
      setConfidenceMeter(res.metrics?.confidenceMeter || 100);
    } catch (e) {}
  }, []);

  const fetchTop3 = useCallback(async () => {
    try {
      const res = await api.get(`/ai/recommendations/${sessionId.current}`);
      setTop3(res.top3 || []);
    } catch (e) {}
  }, []);

  const dismissAlert = useCallback(() => setShowFatigueAlert(false), []);

  const resetSession = useCallback(() => {
    sessionId.current = genSessionId();
    setFatigueScore(0);
    setAdaptation({ level: 'low', showTop3: false, reduceClutter: false });
    setShowFatigueAlert(false);
    setTop3([]);
    setCognitiveLoad(0);
    setConfidenceMeter(100);
  }, []);

  return (
    <AIContext.Provider value={{
      fatigueScore, adaptation, cognitiveLoad, confidenceMeter,
      showFatigueAlert, top3,
      track, fetchFatigue, fetchTop3, dismissAlert, resetSession,
      sessionId: sessionId.current,
    }}>
      {children}
    </AIContext.Provider>
  );
}

export const useAI = () => useContext(AIContext);
