const { Client } = require("@opensearch-project/opensearch");

const openSearchClient = new Client({
  node: process.env.OPENSEARCH_ENDPOINT,
  auth: {
    username: process.env.OPENSEARCH_USER,
    password: process.env.OPENSEARCH_PASSWORD,
  },
});

module.exports = { openSearchClient };
