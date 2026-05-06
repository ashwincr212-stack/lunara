const axios = require("axios");

const BASE_URL = "https://api.vedicastroapi.com/v3-json";

async function callVedicAstroApi(endpoint, params = {}, apiKey) {
  if (!apiKey) {
    throw new Error("Missing VEDIC_ASTRO_API_KEY");
  }

  const url = `${BASE_URL}${endpoint}`;

  const response = await axios.get(url, {
    params: {
      ...params,
      api_key: apiKey,
    },
    timeout: 20000,
  });

  return response.data;
}

module.exports = {
  callVedicAstroApi,
};
