const { unmarshall } = require("@aws-sdk/util-dynamodb");
const { openSearchClient } = require("../../../shared/clients/openSearchClient");

const INDEX_NAME = process.env.OPENSEARCH_INDEX || "products";

/**
 * DynamoDB Streams -> Amazon OpenSearch Indexer
 */
exports.handler = async (event) => {
  const batchItemFailures = [];

  for (const record of event.Records || []) {
    const seqNum = record.dynamodb?.SequenceNumber;

    try {
      if (record.eventName === "REMOVE") {
        const oldImage = unmarshall(record.dynamodb.OldImage);
        if (oldImage.productId) {
          await openSearchClient.delete({
            index: INDEX_NAME,
            id: oldImage.productId,
            ignore: [404],
          });
          console.log(`Removed product ${oldImage.productId} from OpenSearch`);
        }
      } else if (record.eventName === "INSERT" || record.eventName === "MODIFY") {
        const newImage = unmarshall(record.dynamodb.NewImage);
        if (newImage.productId) {
          await openSearchClient.index({
            index: INDEX_NAME,
            id: newImage.productId,
            body: {
              productId: newImage.productId,
              title: newImage.title,
              brand: newImage.brand,
              category: newImage.category || "General",
              description: newImage.description || "",
              price: Number(newImage.price),
              stock: Number(newImage.stock),
              imageUrl: newImage.imageUrl || "",
              createdAt: newImage.createdAt,
            },
            refresh: true,
          });
          console.log(`Indexed product ${newImage.productId} into OpenSearch`);
        }
      }
    } catch (err) {
      console.error(`OpenSearch sync failed for record ${seqNum}:`, err);
      if (seqNum) {
        batchItemFailures.push({ itemIdentifier: seqNum });
      }
    }
  }

  return { batchItemFailures };
};