// Frost Trap configuration
// API_BASE_URL = our AWS API Gateway endpoint (no trailing slash).
// Leave it empty ("") to run offline in local test mode.

window.FROST_TRAP_CONFIG = {
  API_BASE_URL: "https://zip0fccw5k.execute-api.ap-southeast-2.amazonaws.com",
  POLL_INTERVAL_MS: 2500,
  BASE_OFFSETS: {
    totalRequests: 0,
    trappedThreats: 0,
    snsAlerts: 0,
  },
};