const { Client } = require("@opensearch-project/opensearch");

const endpoint = (process.env.OPENSEARCH_ENDPOINT || "").trim();

const openSearchClient = endpoint
  ? new Client({
      node: endpoint,
      auth: {
        username: process.env.OPENSEARCH_USER,
        password: process.env.OPENSEARCH_PASSWORD,
      },
    })
  : null;

module.exports = { openSearchClient };
