/**
 * Scans the BPMN element registry to extract and map all SustainabilityData extensions.
 */
export const extractMetadata = (elementRegistry) => {
  const dims = new Set();
  const vals = new Set();
  const elMap = {};

  elementRegistry.getAll().forEach(element => {
    const bo = element.businessObject;
    if (bo.extensionElements && bo.extensionElements.values) {
      const sustData = bo.extensionElements.values.find(el => el.$type === 'sust:SustainabilityData');
      
      if (sustData && sustData.indicators) {
        elMap[element.id] = { 
          name: bo.name || element.id,
          dimensions: [], 
          values: [], 
          indicators: [] 
        };
        
        sustData.indicators.forEach(ind => {
          const mainName = ind.name || ind.id || "Unknown";
          const indDims = ind.dimensions ? ind.dimensions.split(',').map(d => d.trim()) : [];
          
          const searchTerms = [mainName.toLowerCase(), mainName.replace(/ /g, '_').toLowerCase()];
          
          if (ind.measurements) {
            const measurementsArray = Array.isArray(ind.measurements) ? ind.measurements : [ind.measurements];
            measurementsArray.forEach(m => {
              if (m.dataSource) searchTerms.push(m.dataSource.toLowerCase());
            });
          }

          elMap[element.id].indicators.push({
            displayName: mainName,
            searchTerms: searchTerms,
            dimensions: indDims
          });
          
          if (ind.valueCategory) {
            vals.add(ind.valueCategory);
            if (!elMap[element.id].values.includes(ind.valueCategory)) elMap[element.id].values.push(ind.valueCategory);
          }
          indDims.forEach(d => {
            dims.add(d);
            if (!elMap[element.id].dimensions.includes(d)) elMap[element.id].dimensions.push(d);
          });
        });
      }
    }
  });

  return {
    dimensions: Array.from(dims).sort(),
    values: Array.from(vals).sort(),
    elementMap: elMap
  };
};