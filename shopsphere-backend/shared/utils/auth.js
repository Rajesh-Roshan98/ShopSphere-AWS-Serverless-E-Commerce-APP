const getUserId = (event) => {
  // 1. Production: Cognito JWT Authorizer (API Gateway HTTP API v2)
  const cognitoSub = event.requestContext?.authorizer?.jwt?.claims?.sub;
  if (cognitoSub) return cognitoSub;

  // 2. Fallback: REST API v1 Cognito Authorizer
  const restSub = event.requestContext?.authorizer?.claims?.sub;
  if (restSub) return restSub;

  // 3. Local/Dev fallback header
  return event.headers?.["x-user-id"] || event.headers?.["X-User-Id"] || null;
};

module.exports = { getUserId };