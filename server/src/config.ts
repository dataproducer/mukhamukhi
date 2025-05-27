// Centralized configuration values
export const config = {
  logLevel: process.env.LOG_LEVEL || 'info',
  authHeader: process.env.AUTH_HEADER_NAME || 'authorization',
  port: parseInt(process.env.PORT || '8080', 10),
  
  // OAuth2 and Cognito configuration for logout
  oauth2ProxyUrl: process.env.OAUTH2_PROXY_URL || '',
  cognitoDomain: process.env.COGNITO_DOMAIN || '',
  cognitoClientId: process.env.COGNITO_CLIENT_ID || '',
  finalLogoutUri: process.env.FINAL_LOGOUT_URI || ''
};
