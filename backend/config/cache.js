const NodeCache = require("node-cache");

const cache = new NodeCache({ stdTTL: 60 });
const operationalHubsCacheKey = "hubs:operational";

module.exports = { cache, operationalHubsCacheKey };
