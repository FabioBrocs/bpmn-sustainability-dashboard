import { h } from 'preact';
import { useEffect, useRef } from 'preact/hooks';
import NavigatedViewer from 'bpmn-js/lib/NavigatedViewer.js';
import sustainabilityDescriptor from '../descriptors/sustainability.json';
import { extractMetadata } from '../services/metadata.js';
import dictionary from '../sustainability-dictionary.json';

/**
 * Normalizes a string by converting it to lowercase and removing special characters.
 */
const normalize = (str) => (str || '').toLowerCase().replace(/[^a-z0-9]/g, '');

/**
 * Renders the interactive BPMN diagram, manages canvas overlays, and synchronizes selection states.
 */
export function BpmnViewer({ 
  xml, setMetadata, selectedTasks, setSelectedTasks, comparedMetrics, setComparedMetrics, 
  selectedDimensions, selectedValues 
}) {
  const canvasRef = useRef(null);
  const viewerRef = useRef(null);
  const metadataRef = useRef(null);

  useEffect(() => {
    if (!xml || !canvasRef.current) return;

    if (!viewerRef.current) {
      viewerRef.current = new NavigatedViewer({ 
        container: canvasRef.current,
        moddleExtensions: { sust: sustainabilityDescriptor }
      });
    }

    viewerRef.current.importXML(xml).then(() => {
      viewerRef.current.get('canvas').zoom('fit-viewport', 'auto');
      const extracted = extractMetadata(viewerRef.current.get('elementRegistry'));
      metadataRef.current = extracted;
      setMetadata(extracted);

      const eventBus = viewerRef.current.get('eventBus');
      const overlays = viewerRef.current.get('overlays');

      eventBus.on('element.click', (e) => {
        const originalEvent = e.originalEvent;
        const isMultiSelect = originalEvent && (originalEvent.ctrlKey || originalEvent.metaKey);

        if (extracted.elementMap[e.element.id]) {
          if (isMultiSelect) {
            setSelectedTasks(prev => {
              if (prev.includes(e.element.id)) return prev.filter(id => id !== e.element.id);
              return [...prev, e.element.id];
            });
          } else {
            setSelectedTasks(prev => (prev.length === 1 && prev[0] === e.element.id) ? [] : [e.element.id]);
          }
          setComparedMetrics([]); 
        } else {
          setSelectedTasks([]);
          setComparedMetrics([]);
        }
        document.querySelectorAll('.sust-popup').forEach(p => p.style.display = 'none');
      });

      overlays.clear();
      Object.keys(extracted.elementMap).forEach(id => {
        const taskData = extracted.elementMap[id];
        const overlayNode = document.createElement('div');
        overlayNode.style.position = 'relative';

        const popupPanel = document.createElement('div');
        popupPanel.className = 'sust-popup';
        popupPanel.style.cssText = 'display: none; position: absolute; bottom: 35px; right: 0; width: 220px; background: white; border: 1px solid #28a745; border-radius: 6px; box-shadow: 0 4px 12px rgba(0,0,0,0.15); z-index: 100; flex-direction: column;';
        
        const uniqueDisplayNames = Array.from(new Set(taskData.indicators.map(i => i.displayName)));

        const listContainer = document.createElement('div');
        listContainer.style.cssText = 'padding: 10px; max-height: 150px; overflow-y: auto; background: #fafafa; border-bottom-left-radius: 4px; border-bottom-right-radius: 4px;';
        
        if (uniqueDisplayNames.length > 0) {
          uniqueDisplayNames.forEach(name => {
            const row = document.createElement('div');
            row.className = 'sust-indicator-row';
            row.dataset.taskId = id;
            row.dataset.indicatorName = name;
            row.style.cssText = 'font-size: 11px; margin-bottom: 6px; border-bottom: 1px solid #eee; padding-bottom: 4px; cursor: pointer; border-radius: 4px; padding-left: 6px; transition: all 0.2s; border-left: 3px solid transparent;';
            
            row.onclick = (e) => {
              e.stopPropagation();
              const metricKey = `${id}|${name}`;
              if (e.ctrlKey || e.metaKey) {
                setComparedMetrics(prev => prev.includes(metricKey) ? prev.filter(m => m !== metricKey) : [...prev, metricKey]);
              } else {
                setComparedMetrics([metricKey]);
              }
              setSelectedTasks([]); 
            };

            const dictEntry = dictionary.indicators.find(d => normalize(d.label) === normalize(name) || normalize(d.id) === normalize(name));
            const icon = dictEntry?.icon || '📊';

            row.innerHTML = `<span style="margin-right: 6px;">${icon}</span><strong style="color: #333; text-transform: capitalize;">${name.replace(/_/g, ' ')}</strong>`;
            listContainer.appendChild(row);
          });
        }

        popupPanel.innerHTML = `
          <div class="popup-header" style="background: #28a745; color: white; padding: 6px 10px; font-weight: bold; font-size: 11px; border-top-left-radius: 4px; border-top-right-radius: 4px; display: flex; justify-content: space-between; align-items: center; cursor: move;">
            <span>🌱 Sust. Data</span>
            <span class="close-popup" style="cursor: pointer; font-size: 14px;">&times;</span>
          </div>
        `;
        popupPanel.appendChild(listContainer);

        let isDragging = false, startX, startY, initialLeft, initialTop;
        popupPanel.querySelector('.popup-header').addEventListener('mousedown', (e) => {
          isDragging = true; startX = e.clientX; startY = e.clientY;
          initialLeft = popupPanel.offsetLeft; initialTop = popupPanel.offsetTop; e.preventDefault(); 
        });
        document.addEventListener('mousemove', (e) => {
          if (!isDragging) return;
          popupPanel.style.right = 'auto'; popupPanel.style.bottom = 'auto';
          popupPanel.style.left = (initialLeft + (e.clientX - startX)) + 'px';
          popupPanel.style.top = (initialTop + (e.clientY - startY)) + 'px';
        });
        document.addEventListener('mouseup', () => { isDragging = false; });

        const leafBtn = document.createElement('div');
        leafBtn.style.cssText = 'background: white; border-radius: 50%; width: 28px; height: 28px; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 5px rgba(0,0,0,0.2); cursor: pointer; position: absolute; bottom: -10px; right: -10px; z-index: 99;';
        leafBtn.innerHTML = `<img src="leaf.svg" style="width: 16px; height: 16px; object-fit: contain; filter: invert(47%) sepia(95%) saturate(368%) hue-rotate(82deg) brightness(94%) contrast(89%);" />`;
        
        leafBtn.addEventListener('click', (e) => {
          e.stopPropagation(); 
          const isVisible = popupPanel.style.display !== 'none';
          document.querySelectorAll('.sust-popup').forEach(p => p.style.display = 'none'); 
          popupPanel.style.display = isVisible ? 'none' : 'flex';
        });
        popupPanel.querySelector('.close-popup').addEventListener('click', (e) => { e.stopPropagation(); popupPanel.style.display = 'none'; });

        overlayNode.appendChild(popupPanel); overlayNode.appendChild(leafBtn);
        overlays.add(id, 'sust-leaf', { position: { bottom: 0, right: 0 }, html: overlayNode });
      });
    }).catch(console.error);

    return () => { if (viewerRef.current) viewerRef.current.destroy(); };
  }, [xml]);

  useEffect(() => {
    document.querySelectorAll('.sust-indicator-row').forEach(row => {
      const metricKey = `${row.dataset.taskId}|${row.dataset.indicatorName}`;
      if (comparedMetrics.includes(metricKey)) {
        row.style.backgroundColor = '#e8f5e9'; row.style.borderLeftColor = '#28a745';
      } else {
        row.style.backgroundColor = 'transparent'; row.style.borderLeftColor = 'transparent';
      }
    });

    if (!viewerRef.current || !metadataRef.current) return;
    const canvas = viewerRef.current.get('canvas');
    const elReg = viewerRef.current.get('elementRegistry');

    elReg.getAll().forEach(el => {
      ['highlight-task', 'dimmed-task', 'selected-task', 'clickable-element'].forEach(m => canvas.removeMarker(el.id, m));
      if (metadataRef.current.elementMap[el.id]) canvas.addMarker(el.id, 'clickable-element');
    });

    if (selectedTasks.length > 0) selectedTasks.forEach(t => canvas.addMarker(t, 'selected-task'));

    const isFilterActive = selectedDimensions.size > 0 || selectedValues.size > 0 || comparedMetrics.length > 0;
    if (!isFilterActive && selectedTasks.length === 0) return;

    Object.keys(metadataRef.current.elementMap).forEach(elId => {
      if (selectedTasks.length > 0 && !selectedTasks.includes(elId)) {
         canvas.addMarker(elId, 'dimmed-task'); return;
      }

      let isMatch = false;
      metadataRef.current.elementMap[elId].indicators.forEach(ind => {
         const dictEntry = dictionary.indicators.find(d => normalize(d.label) === normalize(ind.displayName) || normalize(d.id) === normalize(ind.displayName));
         
         let passesDim = true;
         if (selectedDimensions.size > 0) {
             passesDim = dictEntry && dictEntry.dimensions && Array.from(selectedDimensions).every(dim => dictEntry.dimensions.includes(dim));
         }

         let passesVal = true;
         if (selectedValues.size > 0) {
             passesVal = Array.from(selectedValues).every(valId => {
                 const valObj = dictionary.values.find(v => v.id === valId);
                 return valObj && dictEntry && valObj.indicators.includes(dictEntry.id);
             });
         }

         if (comparedMetrics.length > 0) {
             if (comparedMetrics.some(m => m === `${elId}|${ind.displayName}`)) isMatch = true;
         } else if (passesDim && passesVal) {
             isMatch = true;
         }
      });
      canvas.addMarker(elId, isMatch ? 'highlight-task' : 'dimmed-task');
    });
    
    elReg.getAll().forEach(el => { 
        if (!metadataRef.current.elementMap[el.id] && el.type !== 'bpmn:SequenceFlow') canvas.addMarker(el.id, 'dimmed-task'); 
    });
  }, [comparedMetrics, selectedTasks, selectedDimensions, selectedValues]);

  return h('div', { ref: canvasRef, style: { width: '100%', height: '100%' } });
}