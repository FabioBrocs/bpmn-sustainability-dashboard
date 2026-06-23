import { h } from 'preact';
import { useState, useEffect, useCallback, useRef } from 'preact/hooks';
import htm from 'htm';
import { fetchProcessXml, fetchDashboardStats } from '../services/api.js';
import { Sidebar } from './Sidebar.js';
import { BpmnViewer } from './BpmnViewer.js';

const html = htm.bind(h);

/**
 * Main application component managing global state, polling intervals, and layout.
 */
export function DashboardApp() {
  const [xml, setXml] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [metadata, setMetadata] = useState({ dimensions: [], values: [], elementMap: {} });
  const [selectedDimensions, setSelectedDimensions] = useState(new Set());
  const [selectedValues, setSelectedValues] = useState(new Set());
  const [timeRange, setTimeRange] = useState({ type: 'all', customStart: null, customEnd: null });
  const [selectedTasks, setSelectedTasks] = useState([]); 
  const [comparedMetrics, setComparedMetrics] = useState([]);
  const [executionLimit, setExecutionLimit] = useState(100);
  const [sidebarWidth, setSidebarWidth] = useState(420);
  const isResizing = useRef(false);

  const loadStats = useCallback(() => {
    let start = null; let end = null;
    const now = new Date();
    if (timeRange.type === '1h') start = new Date(now.getTime() - 60 * 60 * 1000).toISOString();
    else if (timeRange.type === '24h') start = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
    else if (timeRange.type === '30d') start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
    else if (timeRange.type === 'custom') {
      if (timeRange.customStart) start = new Date(timeRange.customStart).toISOString();
      if (timeRange.customEnd) end = new Date(timeRange.customEnd).toISOString();
    }
    fetchDashboardStats({start, end}, executionLimit).then(setStats).catch(() => {});
  }, [timeRange, executionLimit]);

  useEffect(() => {
    Promise.all([fetchProcessXml(), fetchDashboardStats(null, 100)])
      .then(([xmlData, statsData]) => { setXml(xmlData.xml); setStats(statsData); setLoading(false); })
      .catch(() => { setError('Connection failed.'); setLoading(false); });
  }, []);

  useEffect(() => { 
    loadStats(); 
    const i = setInterval(loadStats, 10000); 
    return () => clearInterval(i); 
  }, [loadStats]);

  const clearFilters = () => {
    setSelectedDimensions(new Set()); setSelectedValues(new Set());
    setTimeRange({ type: 'all', customStart: null, customEnd: null });
    setSelectedTasks([]); setComparedMetrics([]);
  };

  const handleSelectTaskFromChart = (taskId) => {
    if (taskId) {
      setSelectedTasks([taskId]);
      setComparedMetrics([]); 
    }
  };

  if (loading) return html`<div>Loading...</div>`;
  if (error) return html`<div style="color:red;">${error}</div>`;

  return html`
    <div style="display: flex; flex-direction: column; height: 100vh;">
      <div style="padding: 15px 20px; background: #202124; color: white;">
        <h2 style="margin: 0; font-size: 1.2rem;">🌱 Sustainability Analytics</h2>
      </div>
      <div style="display: flex; flex: 1; overflow: hidden;">
        <${Sidebar} 
          width=${sidebarWidth} metadata=${metadata} selectedDimensions=${selectedDimensions} 
          selectedValues=${selectedValues} comparedMetrics=${comparedMetrics} 
          onToggleDimension=${d => setSelectedDimensions(prev => { const n = new Set(prev); n.has(d) ? n.delete(d) : n.add(d); return n; })} 
          onToggleValue=${v => setSelectedValues(prev => { const n = new Set(prev); n.has(v) ? n.delete(v) : n.add(v); return n; })} 
          onClearCompared=${() => setComparedMetrics([])} onClear=${clearFilters} 
          stats=${stats} timeRange=${timeRange} onTimeRangeChange=${setTimeRange} 
          limit=${executionLimit} onLimitChange=${setExecutionLimit} selectedTasks=${selectedTasks}
          onSelectTask=${handleSelectTaskFromChart}
        />
        <div style="width: 5px; cursor: ew-resize; background: #e0e0e0; z-index: 100;" 
             onMouseDown=${() => { isResizing.current = true; document.addEventListener('mousemove', e => { if (isResizing.current) setSidebarWidth(e.clientX); }); document.addEventListener('mouseup', () => { isResizing.current = false; }); }}></div>
        <div style="flex: 1; background: #fdfdfd; position: relative;">
          <${BpmnViewer} xml=${xml} setMetadata=${setMetadata} selectedTasks=${selectedTasks} setSelectedTasks=${setSelectedTasks} comparedMetrics=${comparedMetrics} setComparedMetrics=${setComparedMetrics} selectedDimensions=${selectedDimensions} selectedValues=${selectedValues} />
        </div>
      </div>
    </div>
  `;
}