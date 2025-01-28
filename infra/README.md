# Infrastructure Setup

The `infra` directory contains all the necessary configuration files and setup instructions for running a local containerized version of the frontend application. This local environment is designed to emulate the cloud infrastructure characteristics, providing a consistent development and testing experience that closely mirrors the production environment. However, the contents of this directory are **not intended for deployment or execution in a cloud environment**.

## Local Testing Setup

### Setup
1. Install [Docker Desktop](https://www.docker.com/products/docker-desktop/)
2. Copy the environment template in the infra directory:
```bash
cp infra/.env.sample infra/.env
```
3. Configure the new `infra/.env` file with your settings

### Running Locally
From the project root directory:
```bash
# Start the application
docker compose -f infra/docker-compose.yml up -d

# Stop the application
docker compose -f infra/docker-compose.yml down
```

Access the application at http://localhost

## Architecture Overview

### Cloud Architecture

```mermaid
graph LR
    Client[Browser Client] --> LB[Load Balancer]
    LB --> |"1.Auth"| Cognito
    Cognito --> |"2.JWT"| LB
    
    LB --> |"3.Request + JWT"| Express["APP Conainer: Express Server + Vue Static Files"]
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
3. Upon successful authentication, Load Balancer routes traffic:
   - Static content requests to Express container with Vue.js build
   - API requests (`/api/*`) to the API container
4. Express server extracts JWT token from Cognito header
5. Response includes authentication cookie
6. Subsequent requests include the auth cookie

### Local Development Architecture

```mermaid
graph LR
    Client[Browser Client] --> Nginx[Nginx Reverse Proxy]
    
    Nginx -- "1.Request + JWT" --> Express["APP Conainer: Express Server + Vue Static File"]
    Express -- "2.Static files + auth_name cookie" --> Nginx
    
    Nginx -- "3./api/* + JWT" --> SSH["SSH Tunnel to API"]
    
    style Client fill:#f9f,stroke:#333
    style Nginx fill:#9cf,stroke:#333
    style Express fill:#9f9,stroke:#333
    style SSH fill:#ff9,stroke:#333
```

#### Components and Authentication Flow

- **Nginx Reverse Proxy**: Acts as the entry point, routing requests based on path:
  - Routes `/api/*` requests to the SSH tunnel container that connects to the remote API
  - Routes all other requests to the Express server
  - Injects authorization headers from environment variables
  - Using Nginx as a local entry point solves local CORS issues by placing both the application and API requests under the same domain.

- **Express Server**: 
  - Serves the compiled Vue.js static files
  - Extracts the authorization header and sets it as a domain cookie for client-side access

- **SSH Tunnel**:
  - Creates a secure tunnel to connect with the remote API service
  - Replaces the direct API container connection used in cloud deployment

### Development-to-Production Transition

The transition from local development to cloud deployment is seamless because:
- The Dockerfile and Express server implementation are identical in both environments
- The only significant difference is the API access method:
  - Local: SSH tunnel to API
  - Cloud: Direct container access
- Authentication simulation mirrors the Cognito flow:
  - Local: Environment variables provide auth tokens
  - Cloud: Cognito provides JWT tokens