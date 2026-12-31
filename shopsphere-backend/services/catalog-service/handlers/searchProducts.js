const { ScanCommand } = require("@aws-sdk/lib-dynamodb");
const { docClient } = require("../../../shared/clients/dynamoClient");
const { openSearchClient } = require("../../../shared/clients/openSearchClient");
const { success, error } = require("../../../shared/utils/response");
const { createLogger } = require("../../../shared/utils/logger");

const logger = createLogger("catalog-service");

exports.handler = async (event) => {
  try {
    const query = (event.queryStringParameters?.q || "").trim();
    if (!query) return error(400, "Search query 'q' is required");

    if (openSearchClient) {
      try {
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
      } catch (osErr) {
        logger.warn("OpenSearch unavailable, falling back to DynamoDB scan", event, {
          errorMessage: osErr?.message,
        });
      }
    }

    const fallbackResult = await docClient.send(
      new ScanCommand({
        TableName: process.env.PRODUCTS_TABLE,
      })
    );

    const q = query.toLowerCase();
    const matches = (fallbackResult.Items || []).filter((item) => {
      const haystack = [item.title, item.brand, item.category, item.description]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });

    return success(200, matches);
  } catch (err) {
    logger.error("searchProducts error", err, event, { status: 500 });
    return error(500, "Search failed");
  }
};