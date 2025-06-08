# Express Server Configuration

This Express server serves Vue.js static files and provides logout functionality with JWT name extraction.

## Environment Variables

### Basic Configuration
- `AUTH_HEADER_NAME` - Authentication header name (default: "authorization")

### Required for Logout Functionality
All four variables must be configured for logout endpoint to work:

- `OAUTH2_PROXY_URL` - OAuth2-Proxy service URL
- `COGNITO_DOMAIN` - AWS Cognito User Pool domain  
- `COGNITO_CLIENT_ID` - Cognito App Client ID
- `FINAL_LOGOUT_URI` - Redirect URL after successful logout

## Logging Configuration

### Log Levels (in order of verbosity)
- `error` - Error conditions only
- `warn` - Warning and error messages
- `info` - Informational, warning, and error messages (default)
- `http` - HTTP requests plus all above levels
- `debug` - All messages including debug information

### Configuration
Set via `LOG_LEVEL` environment variable:
```bash
LOG_LEVEL=info  # Default level
LOG_LEVEL=debug # For development
LOG_LEVEL=error # For production (minimal logging)
```

## Endpoints

- `GET /health` - Health check endpoint
- `GET /logout` - OAuth2/Cognito logout with redirect
- `GET /landing` - Landing page (redirects to `/overview` if authenticated)
- `GET /*` - Serves Vue.js static files

## Authentication Flow

### Two-Step Authentication Check
1. **OAuth2 Proxy Cookie**: Checks for `_oauth2_proxy` cookie presence
   - If missing: User is not authenticated → Redirect to `/landing`
   - If present: User is authenticated → Continue to JWT processing

2. **JWT Name Extraction** (only if OAuth2 cookie exists):
   - Reads JWT tokens from `AUTH_HEADER_NAME` header
   - Extracts `name` field from token payload
   - Sets `auth_name` cookie for frontend use
   - Clears cookie if no valid token present

### Landing Page Behavior
- When auth layer redirects all traffic to `/landing` (e.g., from root `/`), authenticated users are automatically redirected to `/overview`
- Unauthenticated users see the landing page normally

### Unauthenticated Access
When `_oauth2_proxy` cookie is not present:
1. Allows direct access to `/landing` path and `/health` endpoint
2. Redirects all other requests to `/landing`
3. Vue.js handles internal routing once authenticated

## Logout Flow

1. Validates logout configuration
2. Clears authentication cookies
3. Redirects to OAuth2-Proxy logout endpoint
4. OAuth2-Proxy redirects to Cognito logout
5. Cognito redirects to `FINAL_LOGOUT_URI`
