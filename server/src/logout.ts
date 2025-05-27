import { Request, Response } from 'express';
import { logger } from './logger';
import { config } from './config';

export const logout = (req: Request, res: Response) => {
  try {
    // Validate required configuration
    const { oauth2ProxyUrl, cognitoDomain, cognitoClientId, finalLogoutUri } = config;

    if (!oauth2ProxyUrl || !cognitoDomain || !cognitoClientId || !finalLogoutUri) {
      logger.error('Missing required logout configuration. Please check environment variables.');
      return res.status(500).json({
        error: 'Logout configuration incomplete',
        message: 'Missing required logout configuration.'
      });
    }

    logger.info(`Processing logout request from ${req.ip}`);

    // Clear authentication cookies
    res.clearCookie('auth_name', {
      path: '/',
      secure: true,
      sameSite: 'strict'
    });

    // Build Cognito logout URL (following exact requirement format)
    const cognitoLogout = `${cognitoDomain}/logout` +
      `?client_id=${cognitoClientId}` +
      `&logout_uri=${finalLogoutUri}`;

    // Build OAuth2 Proxy logout URL with Cognito redirect
    const logoutUrl = `${oauth2ProxyUrl}/oauth2/sign_out?rd=${encodeURIComponent(cognitoLogout)}`;

    logger.info(`Redirecting to logout URL: ${logoutUrl}`);

    // Redirect to the composed logout URL
    res.redirect(logoutUrl);

  } catch (error) {
    logger.error(`Error during logout: ${error instanceof Error ? error.message : String(error)}`);
    res.status(500).json({
      error: 'Internal server error during logout'
    });
  }
};
