import {
  CognitoIdentityProviderClient,
  SignUpCommand,
  ConfirmSignUpCommand,
  InitiateAuthCommand,
} from "@aws-sdk/client-cognito-identity-provider";

const REGION = import.meta.env.VITE_AWS_REGION || "us-east-1";
const CLIENT_ID = import.meta.env.VITE_COGNITO_CLIENT_ID || "";

export const isCognitoConfigured = () =>
  Boolean(CLIENT_ID && !CLIENT_ID.includes("your-cognito"));

const cognitoClient = new CognitoIdentityProviderClient({ region: REGION });

const assertCognitoConfigured = () => {
  if (!isCognitoConfigured()) {
    throw new Error("VITE_COGNITO_CLIENT_ID is not configured in .env");
  }
};

export const signUpUser = async ({ email, password, fullName }) => {
  assertCognitoConfigured();

  return cognitoClient.send(
    new SignUpCommand({
      ClientId: CLIENT_ID,
      Username: email,
      Password: password,
      UserAttributes: [
        { Name: "email", Value: email },
        { Name: "name", Value: fullName },
      ],
    })
  );
};

export const confirmUserSignUp = async ({ email, code }) => {
  assertCognitoConfigured();

  return cognitoClient.send(
    new ConfirmSignUpCommand({
      ClientId: CLIENT_ID,
      Username: email,
      ConfirmationCode: code,
    })
  );
};

export const loginUser = async ({ email, password }) => {
  assertCognitoConfigured();

  const res = await cognitoClient.send(
    new InitiateAuthCommand({
      AuthFlow: "USER_PASSWORD_AUTH",
      ClientId: CLIENT_ID,
      AuthParameters: {
        USERNAME: email,
        PASSWORD: password,
      },
    })
  );

  return {
    idToken: res.AuthenticationResult.IdToken,
    accessToken: res.AuthenticationResult.AccessToken,
    email,
  };
};