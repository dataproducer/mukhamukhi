# Infrastructure Setup

The `infra` directory contains configuration files for running a local containerized version of the frontend application.

## Local Testing Setup

### Prerequisites
1. Install [Docker Desktop](https://www.docker.com/products/docker-desktop/)
2. Set up API access through AWS Session Manager:
   ```bash
   # 1. Install AWS CLI
   # https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html
   
   # 2. Install Session Manager plugin
   # https://s3.amazonaws.com/session-manager-downloads/plugin/latest/windows/SessionManagerPluginSetup.exe
   
   # 3. Configure your AWS profile
   aws configure --profile dev-cerb-{your-username}
   
   # 4. Start port forwarding (keep this terminal open)
   aws ssm start-session \
     --target i-080d9cfb4db1fa409 \
     --document-name AWS-StartPortForwardingSession \
     --parameters "portNumber=3000,localPortNumber=3000" \
     --profile dev-cerb-{your-username}
   ```

### Running Locally
From the project root directory:

```bash
# Regular usage
docker compose -f infra/docker-compose.yml up -d

# When code has changed
docker compose -f infra/docker-compose.yml up -d --build

# To stop the application
docker compose -f infra/docker-compose.yml down
```

Access the application at http://localhost

### Configuration
You can customize behavior by creating an `.env` file:
```bash
cp infra/.env.example infra/.env
```

#### Basic Configuration (Optional)
- `API_BEARER_TOKEN`: Default token for API requests. Also controls OAuth2 cookie simulation:
  - When set: Nginx creates `_oauth2_proxy` cookie for authenticated access
  - When empty/commented: No cookie created, simulates unauthenticated user (redirects to /landing)
- `AUTH_HEADER_NAME`: Custom authorization header name (default: "Authorization")
- `API_PORT`: Port for API tunnel connection (default: 3000)

#### Logout Configuration (Optional)
Required only if using the `/logout` endpoint functionality:
- `OAUTH2_PROXY_URL`: OAuth2-Proxy service URL
- `COGNITO_DOMAIN`: AWS Cognito User Pool domain
- `COGNITO_CLIENT_ID`: Cognito App Client ID  
- `FINAL_LOGOUT_URI`: Redirect URL after successful logout

For detailed Express server configuration and functionality, see [Express Server Documentation](../server/README.md).

## Architecture Overview

### Cloud Architecture

```mermaid
graph LR
    Client[Browser Client] --> LB[Load Balancer]
    LB --> |"1.Auth"| Cognito
    Cognito --> |"2.JWT + _oauth2_proxy cookie"| LB
    
    LB --> |"3.Request + JWT + cookie"| Express["APP Container: Express Server + Vue Static Files"]
    Express --> |"4.Static files + auth_name cookie"| LB
    
    LB --> |"5./api/* + JWT"| API["API Container"]
    
    style Client fill:#f9f,stroke:#333
    style LB fill:#9cf,stroke:#333
    style Cognito fill:#ddd,stroke:#333
    style Express fill:#9f9,stroke:#333
    style API fill:#ff9,stroke:#333
```

The cloud deployment follows this authentication flow:
1. User requests access to the application 
2. AWS Load Balancer routes request to Cognito for authentication
3. Upon successful authentication, OAuth2 Proxy sets `_oauth2_proxy` cookie
4. Express server checks for `_oauth2_proxy` cookie presence:
   - No cookie → Redirect to `/landing`
   - Cookie exists → Extract JWT token and set `auth_name` cookie
5. API requests include JWT for backend authentication

### Local Development Architecture

```mermaid
graph LR
    Client[Browser Client] --> Nginx[Nginx Reverse Proxy]
    
    Nginx -- "1.Request + JWT + cookie" --> Express["APP Container: Express Server + Vue Static Files"]
    Express -- "2.Static files + auth_name cookie" --> Nginx
    
    Nginx -- "3./api/* + JWT" --> Host["Host machine with AWS SSM tunnel"]
    
    style Client fill:#f9f,stroke:#333
    style Nginx fill:#9cf,stroke:#333
    style Express fill:#9f9,stroke:#333
    style Host fill:#ff9,stroke:#333
```

#### Components and Authentication Flow

- **Nginx Reverse Proxy**: Acts as the entry point, routing requests based on path:
  - Redirects root `/` to `/landing` to simulate K8s authentication layer behavior
  - Routes `/api/*` requests to the SSH tunnel container that connects to the remote API
  - Routes all other requests to the Express server
  - Simulates OAuth2 authentication by setting `_oauth2_proxy` cookie when `API_BEARER_TOKEN` is configured
  - Does not set cookie when `API_BEARER_TOKEN` is empty (simulates unauthenticated user)

- **Express Server**: 
  - Checks for `_oauth2_proxy` cookie to determine authentication status
  - Redirects to `/landing` if cookie is missing
  - Extracts JWT tokens and sets `auth_name` cookie when authenticated
  - Provides `/logout` endpoint for OAuth2/Cognito logout functionality

- **SSH Tunnel**:
  - Creates a secure tunnel to connect with the remote API service
  - Replaces the direct API container connection used in cloud deployment

### Development-to-Production Transition

The transition from local development to cloud deployment is seamless because:
- The Dockerfile and Express server implementation are identical in both environments
- Authentication flow is consistent:
  - Cloud: OAuth2 Proxy sets `_oauth2_proxy` cookie after Cognito auth
  - Local: Nginx simulates cookie when bearer token is configured
- The only significant difference is the API access method:
  - Local: SSH tunnel to API
  - Cloud: Direct container access
