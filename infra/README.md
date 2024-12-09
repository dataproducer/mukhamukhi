# Infrastructure Configuration

EOS Client infrastructure setup and deployment configurations.

## Architecture
```mermaid
flowchart TD
    A[Client Request] --> B{Kubernetes Ingress}
    B --> |/api Routes| C[Redirect to API Service]
    B --> |Other Routes| D{Nginx Server}
    subgraph "Production Container"
        D --> |Existing File: index.html| E[Serve index.html]
        D --> |Any Other Route| F[Redirect to index.html]
        F --> G[Vue Router Handles Routing]
        G --> H[Renders Correct Component]
    end
```

## Configuration Files

- `Dockerfile.dev` - Development environment setup
- `Dockerfile.prod` - Production build configuration
- `nginx.conf` - Nginx reverse proxy settings

## Development Setup

Build the image:
```bash
docker build -f infra/Dockerfile.dev -t eos-client:dev .
```

Run the container:
```bash
docker run --rm -p 5173:5173 -v ${PWD}:/app -v /app/node_modules --name eos-client-dev-container eos-client:dev
```

The application will be available at `http://localhost:5173`.

> **Note:** Rebuild the image when modifying `package.json` or `Dockerfile.dev`

## Production Deployment

Build:
```bash
docker build -t eos-client:prod -f infra/Dockerfile.prod .
```

Run:
```bash
docker run --rm --name eos-client-container -p 80:80 eos-client:prod
```

Access the application at `http://localhost`.