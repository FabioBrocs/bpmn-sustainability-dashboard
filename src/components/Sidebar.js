import { h } from 'preact';
import htm from 'htm';
import { IndicatorChart } from './IndicatorChart.js';
import dictionary from '../sustainability-dictionary.json';

const html = htm.bind(h);

/**
 * Normalizes a string by converting it to lowercase and removing special characters.
 */
const normalize = (str) => (str || '').toLowerCase().replace(/[^a-z0-9]/g, '');

/**
 * Retrieves the matching dictionary configuration entry for a given display name.
 */
const getDictionaryEntry = (displayName) => {
  const normName = normalize(displayName);
  return dictionary.indicators.find(ind => normalize(ind.label) === normName || normalize(ind.id) === normName);
};

/**
 * Finds the most relevant indicator definition matching the historic database variable.
 */
const findMatchingIndicator = (dbVar, taskIndicators) => {
  const normDb = normalize(dbVar);

  let exactNameMatch = taskIndicators.find(ti => normalize(ti.displayName) === normDb);
  if (exactNameMatch) return exactNameMatch;

  const exactMatches = taskIndicators.filter(ti => ti.searchTerms.some(st => normalize(st) === normDb));
  if (exactMatches.length === 1) return exactMatches[0];
  
  if (exactMatches.length > 1) {
    const rawOwner = exactMatches.find(ti => {
       const dictEntry = getDictionaryEntry(ti.displayName);
       return dictEntry && dictEntry.type === 'raw';
    });
    if (rawOwner) return rawOwner;
    return exactMatches[0]; 
  }

  const sortedIndicators = [...taskIndicators].sort((a, b) => {
      const lenA = Math.max(...a.searchTerms.map(s => s.length));
      const lenB = Math.max(...b.searchTerms.map(s => s.length));
      return lenB - lenA;
  });

  return sortedIndicators.find(ti => ti.searchTerms.some(st => {
      const normSt = normalize(st);
      return normSt.length > 2 && normDb.includes(normSt);
  }));
};

/**
 * Sidebar UI component handling the filtering logic and the dynamic rendering of IndicatorCharts.
 */
export function Sidebar({ 
  width, metadata, selectedDimensions, selectedValues, comparedMetrics, 
  onToggleDimension, onToggleValue, onClearCompared, onClear, 
  stats, timeRange, onTimeRangeChange, limit, onLimitChange, selectedTasks, onSelectTask 
}) {
  const handlePresetChange = (e) => onTimeRangeChange({ ...timeRange, type: e.target.value });
  const handleCustomStart = (e) => onTimeRangeChange({ ...timeRange, customStart: e.target.value });
  const handleCustomEnd = (e) => onTimeRangeChange({ ...timeRange, customEnd: e.target.value });

  const labels = stats && stats.labels ? stats.labels.map(isoStr => {
    const d = new Date(isoStr);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }) : [];

  let chartsToRender = [];
  
  if (stats && stats.trends && stats.task_variables) {
    const passesFilters = (dictEntry) => {
      if (selectedDimensions.size === 0 && selectedValues.size === 0) return true;
      if (!dictEntry) return false;

      if (selectedDimensions.size > 0) {
        if (!dictEntry.dimensions) return false;
        const hasAllSelectedDims = Array.from(selectedDimensions).every(dim => dictEntry.dimensions.includes(dim));
        if (!hasAllSelectedDims) return false;
      }

      if (selectedValues.size > 0) {
        const hasAllSelectedVals = Array.from(selectedValues).every(valId => {
          const valObj = dictionary.values.find(v => v.id === valId);
          return valObj && valObj.indicators.includes(dictEntry.id);
        });
        if (!hasAllSelectedVals) return false;
      }
      return true;
    };

    if (comparedMetrics && comparedMetrics.length > 0) {
      comparedMetrics.forEach(metricKey => {
        const [taskId, indicatorName] = metricKey.split('|');
        const taskData = metadata.elementMap[taskId];
        const varsFromTask = stats.task_variables[taskId] || [];

        varsFromTask.forEach(dbVar => {
          if (!stats.trends[dbVar]) return;
          const indicatorMatch = findMatchingIndicator(dbVar, taskData.indicators);
          
          if (indicatorMatch && normalize(indicatorMatch.displayName) === normalize(indicatorName)) {
            const dictEntry = getDictionaryEntry(indicatorMatch.displayName);
            chartsToRender.push({
              id: `${taskId}_${dbVar}`, 
              taskId: taskId,
              title: `${indicatorMatch.displayName} (${taskData.name || taskId})`, 
              data: stats.trends[dbVar],
              config: dictEntry ? dictEntry.chartConfig : { min: 0, max: 100, color: "#6c757d" },
              categoryMapping: dictEntry ? dictEntry.categoryMapping : null
            });
          }
        });
      });
    } else {
      Object.keys(metadata.elementMap).forEach(taskId => {
        if (selectedTasks.length > 0 && !selectedTasks.includes(taskId)) return;

        const taskData = metadata.elementMap[taskId];
        const varsFromBackend = stats.task_variables[taskId] || [];
        
        varsFromBackend.forEach(dbVar => {
          if (stats.trends[dbVar]) {
            const indicatorMatch = findMatchingIndicator(dbVar, taskData.indicators);
            const baseTitle = indicatorMatch ? indicatorMatch.displayName : dbVar;
            const dictEntry = getDictionaryEntry(baseTitle);

            if (!passesFilters(dictEntry)) return;

            const title = (selectedTasks.length > 1 || selectedTasks.length === 0) 
              ? `${baseTitle} (${taskData.name || taskId})` 
              : baseTitle;

            chartsToRender.push({ 
              id: dbVar, 
              taskId: taskId,
              title, 
              data: stats.trends[dbVar], 
              config: dictEntry ? dictEntry.chartConfig : { min: 0, max: 100, color: "#6c757d" },
              categoryMapping: dictEntry ? dictEntry.categoryMapping : null
            });
          }
        });
      });
    }
  }

  chartsToRender = Array.from(new Map(chartsToRender.map(c => [c.id, c])).values());

  return html`
    <div style="width: ${width}px; min-width: 300px; max-width: 800px; background: white; padding: 20px; display: flex; flex-direction: column; overflow-y: auto; box-sizing: border-box;">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #28a745; padding-bottom: 10px; margin-bottom: 20px;">
        <h3 style="margin: 0; color: #333;">Data Filters</h3>
        <button onClick=${onClear} style="background: transparent; border: 1px solid #dc3545; color: #dc3545; border-radius: 4px; cursor: pointer; padding: 4px 8px; font-size: 0.8rem;">Clear All</button>
      </div>

      ${comparedMetrics && comparedMetrics.length > 0 ? html`
        <div style="background: #e2e3e5; padding: 10px; border-radius: 6px; margin-bottom: 15px; display: flex; justify-content: space-between; align-items: center; border-left: 4px solid #007bff;">
          <span style="font-size: 0.85rem; color: #333;"><strong>Comparing:</strong> ${comparedMetrics.length} metrics</span>
          <button onClick=${onClearCompared} style="background: white; border: 1px solid #ccc; border-radius: 4px; cursor: pointer; padding: 2px 6px; font-size: 0.75rem; color: #dc3545;">Reset</button>
        </div>
      ` : null}

      <div class="filter-section">
        <span class="filter-label">Time Period</span>
        <select value=${timeRange.type} onChange=${handlePresetChange} style="width: 100%; padding: 8px; border-radius: 4px; border: 1px solid #d1d5db; font-family: inherit;">
          <option value="all">All Time</option>
          <option value="1h">Last Hour</option>
          <option value="24h">Last 24 Hours</option>
          <option value="30d">Last 30 Days</option>
          <option value="custom">Custom Range...</option>
        </select>
        ${timeRange.type === 'custom' ? html`
          <div style="display: flex; gap: 10px; margin-top: 10px;">
            <input type="datetime-local" value=${timeRange.customStart || ''} onChange=${handleCustomStart} style="flex: 1; padding: 6px; font-size: 0.8rem; border: 1px solid #ccc; border-radius: 4px;" />
            <input type="datetime-local" value=${timeRange.customEnd || ''} onChange=${handleCustomEnd} style="flex: 1; padding: 6px; font-size: 0.8rem; border: 1px solid #ccc; border-radius: 4px;" />
          </div>
        ` : null}
      </div>
      
      <div class="filter-section">
        <span class="filter-label">Dimensions (AND Logic)</span>
        <div class="filter-options">
          ${dictionary.dimensions.map(d => html`
            <button class="filter-btn ${selectedDimensions.has(d.id) ? 'active' : ''}" onClick=${() => onToggleDimension(d.id)}>${d.label}</button>
          `)}
        </div>
      </div>

      <div class="filter-section" style="margin-top: 20px;">
        <span class="filter-label">Target Values (AND Logic)</span>
        <div class="filter-options">
          ${dictionary.values.map(v => html`
            <button class="filter-btn ${selectedValues.has(v.id) ? 'active' : ''}" onClick=${() => onToggleValue(v.id)}>${v.label}</button>
          `)}
        </div>
      </div>

      <div style="margin-top: 40px; border-top: 1px solid #eee; padding-top: 20px;">
         <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 20px;">
            <h3 style="margin: 0; color: #333; font-size: 1rem;">
               ${selectedTasks && selectedTasks.length === 1 
                  ? metadata.elementMap[selectedTasks[0]].name 
                  : selectedTasks && selectedTasks.length > 1 
                  ? `Comparing ${selectedTasks.length} Tasks` 
                  : 'Aggregated Metrics'}
            </h3>
            <div style="display: flex; align-items: center; gap: 8px;">
               <span style="font-size: 0.75rem; color: #6b7280; font-weight: bold; text-transform: uppercase;">Limit:</span>
               <input type="number" min="1" max="1000" value=${limit} onChange=${e => onLimitChange(e.target.value)} style="width: 50px; padding: 2px 4px; border: 1px solid #ccc; border-radius: 4px; font-size: 0.8rem;" />
            </div>
         </div>
         
         <p style="color: #888; font-size: 0.85rem; margin-top: -10px; margin-bottom: 20px;">
           Executions in period: <strong>${stats ? stats.total_executions : 0}</strong>
         </p>
         
         ${chartsToRender.length === 0 
            ? html`<div style="padding: 12px; background: #ffeeba; border: 1px solid #ffdf7e; border-radius: 4px; color: #856404; font-size: 0.85rem;">No Data Found / Matches Filters</div>` 
            : chartsToRender.map(chart => html`
                <${IndicatorChart} 
                  key=${chart.id} 
                  title=${chart.title} 
                  data=${chart.data} 
                  labels=${labels} 
                  chartConfig=${chart.config} 
                  categoryMapping=${chart.categoryMapping}
                  onChartClick=${() => onSelectTask(chart.taskId)} 
                />
              `)
         }
      </div>
    </div>
  `;
}