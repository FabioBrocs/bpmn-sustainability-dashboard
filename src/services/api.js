import { MOCK_XML, MOCK_STATS } from '../mocks/mock-data.js';

const USE_MOCK_DATA = false; 
const BACKEND_URL = 'http://localhost:8080/api/dashboard';

/**
 * Fetches the latest deployed BPMN XML string from the Spring Boot backend.
 */
export const fetchProcessXml = async () => {
  if (USE_MOCK_DATA) {
    console.log("🛠️ [MOCK] Loading XML from local module...");
    return Promise.resolve({ xml: MOCK_XML });
  }

  const response = await fetch(`${BACKEND_URL}/process-xml`);
  if (!response.ok) throw new Error("Failed to fetch real XML");
  return response.json();
};

/**
 * Fetches historic execution statistics based on time ranges and limits.
 */
export const fetchDashboardStats = async (timeRange, limit = 100) => {
  if (USE_MOCK_DATA) {
    console.log(`🛠️ [MOCK] Loading stats from local module (Limit: ${limit})...`);
    return Promise.resolve(MOCK_STATS);
  }

  let url = `${BACKEND_URL}/stats`;
  const params = new URLSearchParams();
  
  if (timeRange && timeRange.start) params.append('start', timeRange.start);
  if (timeRange && timeRange.end) params.append('end', timeRange.end);
  params.append('limit', limit);
  
  if (params.toString()) {
    url += '?' + params.toString();
  }

  const response = await fetch(url);
  if (!response.ok) throw new Error("Failed to fetch real stats");
  return response.json();
};