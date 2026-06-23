import { h } from 'preact';
import { useEffect, useRef } from 'preact/hooks';
import htm from 'htm';
import Chart from 'chart.js/auto';

const html = htm.bind(h);

/**
 * Wrapper component for Chart.js rendering line charts with dynamic categorical mapping and configurations.
 */
export function IndicatorChart({ title, data, labels, chartConfig, categoryMapping, onChartClick }) {
  const canvasRef = useRef(null);
  const chartInstance = useRef(null);

  useEffect(() => {
    if (canvasRef.current) {
      if (chartInstance.current) chartInstance.current.destroy();

      chartInstance.current = new Chart(canvasRef.current, {
        type: 'line',
        data: {
          labels: labels,
          datasets: [{
            label: title,
            data: data,
            borderColor: chartConfig.color || '#000',
            backgroundColor: (chartConfig.color || '#000') + '1a',
            tension: 0.3,
            spanGaps: true,
            stepped: categoryMapping ? 'middle' : false,
            pointRadius: 2,        
            pointHoverRadius: 6,   
            pointHitRadius: 20     
          }]
        },
        options: {
          responsive: true,
          animation: false,
          interaction: { mode: 'index', intersect: false }, 
          plugins: {
            legend: { display: false },
            tooltip: {
              displayColors: false,
              callbacks: {
                title: () => null,
                label: function(context) {
                  let val = context.parsed.y;
                  if (categoryMapping && categoryMapping[val]) {
                    return categoryMapping[val];
                  }
                  return val;
                }
              }
            }
          },
          scales: {
            y: { 
              type: 'linear', 
              display: true, 
              position: 'left',
              min: chartConfig.min || 0,
              max: chartConfig.max || 100,
              ticks: {
                stepSize: categoryMapping ? 1 : undefined,
                callback: function(value) {
                  if (categoryMapping && categoryMapping[value]) return categoryMapping[value];
                  if (categoryMapping && !categoryMapping[value]) return '';
                  return value;
                }
              }
            }
          }
        }
      });
    }
    return () => { if (chartInstance.current) chartInstance.current.destroy(); };
  }, [title, data, labels, chartConfig, categoryMapping]);

  return html`
    <div onClick=${onChartClick} style="margin-bottom: 24px; background: #fdfdfd; padding: 10px; border-radius: 8px; border: 1px solid #eee; cursor: pointer; transition: box-shadow 0.2s;" onMouseOver=${e => e.currentTarget.style.boxShadow = '0 4px 8px rgba(0,0,0,0.1)'} onMouseOut=${e => e.currentTarget.style.boxShadow = 'none'}>
      <h4 style="margin: 0 0 10px 0; font-size: 0.9rem; color: #444; text-transform: uppercase;">${title}</h4>
      <canvas ref=${canvasRef}></canvas>
    </div>
  `;
}