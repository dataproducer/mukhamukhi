# eos-client

This template should help get you started developing with Vue 3 in Vite.

## Recommended IDE Setup

[VSCode](https://code.visualstudio.com/) + [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Type Support for `.vue` Imports in TS

TypeScript cannot handle type information for `.vue` imports by default, so we replace the `tsc` CLI with `vue-tsc` for type checking. In editors, we need [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) to make the TypeScript language service aware of `.vue` types.

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Type-Check, Compile and Minify for Production

```sh
npm run build
```

### Run Unit Tests with [Vitest](https://vitest.dev/)

```sh
npm run test:unit
```

### Run End-to-End Tests with [Playwright](https://playwright.dev)

```sh
# Install browsers for the first run
npx playwright install

# When testing on CI, must build the project first
npm run build

# Runs the end-to-end tests
npm run test:e2e
# Runs the tests only on Chromium
npm run test:e2e -- --project=chromium
# Runs the tests of a specific file
npm run test:e2e -- tests/example.spec.ts
# Runs the tests in debug mode
npm run test:e2e -- --debug
```

### Lint with [ESLint](https://eslint.org/)

```sh
npm run lint
```

## Docker Setup for Development

### Build the Docker Image

To build the Docker image for development:

```sh
docker build -f infra/Dockerfile.dev -t eos-client-dev .
```

### Run the Docker Container

To run the Docker container for development:

```sh
docker run --rm -p 5173:5173 -v ${PWD}:/app -v /app/node_modules --name eos-client-dev-container eos-client-dev
```

### When to Rebuild the Docker Image

You need to rebuild the Docker image if you make changes to `package.json` or `Dockerfile.dev`. See the [Build the Docker Image](#build-the-docker-image) section for the command.

### Accessing the Application

Once the container is running, you can access the application at `http://localhost:5173`.

### Stopping the Docker Container

To stop the Docker container, press `Ctrl + C` (Windows/Linux) or `Cmd + C` (macOS) in the terminal where the container is running.
