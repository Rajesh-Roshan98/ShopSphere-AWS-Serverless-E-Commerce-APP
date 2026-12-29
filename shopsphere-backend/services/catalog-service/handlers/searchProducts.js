const { openSearchClient } = require("../../../shared/clients/openSearchClient");
const { success, error } = require("../../../shared/utils/response");

exports.handler = async (event) => {
  try {
    const query = event.queryStringParameters?.q || "";
    if (!query) return error(400, "Search query 'q' is required");

    const response = await openSearchClient.search({
      index: process.env.OPENSEARCH_INDEX || "products",
      body: {
        query: {
          multi_match: {
            query,
            fields: ["title^2", "brand", "category", "description"],
            fuzziness: "AUTO",
          },
        },
      },
    });

    const hits = response.body.hits.hits.map((hit) => hit._source);
    return success(200, hits);
  } catch (err) {
    console.error("searchProducts error:", err);
    return error(500, "Search failed");
  }
};