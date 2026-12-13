# OTUS JavaScript QA Engineer

Создано в рамках курса OTUS JavaScript QA Engineer.

## Tech Stack

- JavaScript / TypeScript
- Node.js
- Jest
- Babel
- Ajv
- Jest HTML Reporters
- Docker

## Local Test Execution

```bash
npm ci
npm test
```

## Docker Test Execution

### Build the Docker image

```bash
docker build -t otus-qajs .
```

### Run tests with default resources

```bash
docker run otus-qajs sh -c "npm test"
```

### Run tests with limited resources

```bash
docker run --memory=1G --cpus=2 otus-qajs sh -c "NODE_OPTIONS='--max-old-space-size=1024' npm test"
```

### Save HTML reports using a bind mount

PowerShell:

```powershell
New-Item -ItemType Directory -Force -Path reports/docker-bind
docker run --rm --mount "type=bind,source=$((Resolve-Path ./reports/docker-bind).Path),target=/app/reports" otus-qajs sh -c "npm test"
```

## Test Execution Results

| Environment | Node.js | Tests | Jest Time |
|---|---|---|---:|
| Local (Windows 11) | 24.19.0 | 31/31 passed | 18.746 s |
| Docker (default resources) | 26.14.0 | 31/31 passed | 19.990 s |
| Docker (2 CPUs, 1 GiB RAM) | 26.14.0 | 31/31 passed | 23.151 s |
| Docker (bind mount) | 26.14.0 | 31/31 passed | 19.879 s |

## Additional Observations

- Initial Docker build: 81.9 s.
- Cached Docker build: 1.5 s.
- Jest maxWorkers with default resources: 15.
- Jest maxWorkers with limited resources: 1.
- HTML reports were successfully extracted using `docker cp` and preserved using a bind mount.

Execution times are indicative because Node.js and npm versions differ, the number of runs is limited, and API tests depend on an external service.
## Environment Configuration

The framework supports environment variables for test configuration.

| Variable | Default value | Description |
|---|---|---|
| API_BASE_URL | https://bookstore.demoqa.com | Target API URL |
| TEST_USER_PREFIX | otus_services | Test username prefix |

To configure the local environment, copy `.env.example` to `.env`.

PowerShell:

```powershell
Copy-Item .env.example .env
```

The `.env` file is optional and is excluded from Git and Docker build context.

Test passwords are generated dynamically using the Node.js crypto module.

Environment variables can also be passed directly to Docker:

```bash
docker run --rm -e TEST_USER_PREFIX=otus_docker otus-qajs sh -c "npm test"
```
