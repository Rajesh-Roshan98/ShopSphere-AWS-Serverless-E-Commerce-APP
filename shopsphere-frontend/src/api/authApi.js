import {
  CognitoIdentityProviderClient,
  SignUpCommand,
  ConfirmSignUpCommand,
  ResendConfirmationCodeCommand,
  ForgotPasswordCommand,
  ConfirmForgotPasswordCommand,
  ChangePasswordCommand,
  DeleteUserCommand,
  InitiateAuthCommand,
  GlobalSignOutCommand,
} from "@aws-sdk/client-cognito-identity-provider";
import apiClient from "./apiClient";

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

export const resendConfirmationCode = async ({ email }) => {
  assertCognitoConfigured();

  return cognitoClient.send(
    new ResendConfirmationCodeCommand({
      ClientId: CLIENT_ID,
      Username: email,
    })
  );
};

export const forgotPassword = async ({ email }) => {
  assertCognitoConfigured();

  return cognitoClient.send(
    new ForgotPasswordCommand({
      ClientId: CLIENT_ID,
      Username: email,
    })
  );
};

export const confirmForgotPassword = async ({ email, code, newPassword }) => {
  assertCognitoConfigured();

  return cognitoClient.send(
    new ConfirmForgotPasswordCommand({
      ClientId: CLIENT_ID,
      Username: email,
      ConfirmationCode: code,
      Password: newPassword,
    })
  );
};

export const changePassword = async ({ currentPassword, newPassword }) => {
  assertCognitoConfigured();

  const accessToken = sessionStorage.getItem("shopsphere_access_token");
  if (!accessToken) {
    throw new Error("Please sign in again to change your password.");
  }

  return cognitoClient.send(
    new ChangePasswordCommand({
      AccessToken: accessToken,
      PreviousPassword: currentPassword,
      ProposedPassword: newPassword,
    })
  );
};

export const deleteUserAccount = async () => {
  assertCognitoConfigured();

  const accessToken = sessionStorage.getItem("shopsphere_access_token");
  if (!accessToken) {
    throw new Error("Please sign in again to delete your account.");
  }

  return cognitoClient.send(
    new DeleteUserCommand({
      AccessToken: accessToken,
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

export const logoutUser = async (accessToken) => {
  // Best-effort Cognito global sign-out (revokes refresh tokens)
  if (isCognitoConfigured() && accessToken) {
    try {
      await cognitoClient.send(
        new GlobalSignOutCommand({ AccessToken: accessToken })
      );
    } catch {
      // Ignore if token is already expired
    }
  }

  // Notify backend logout endpoint for audit logging
  try {
    await apiClient.post("/auth/logout");
  } catch {
    // Still clear client session even if API is unreachable
  }
};