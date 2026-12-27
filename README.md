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
- GitHub Actions
- GitHub Pages
- Telegram Bot API
- Prettier
- Playwright

## Local Test Execution
Node.js 24.19.0 is used consistently across local, Docker, and CI environments.

```bash
npm ci
npm test
```
## UI Test Execution

UI tests cover the DemoQA Book Store application using Playwright and Jest.

```bash
npm ci
npx playwright install chromium
npm run test:ui
```

UI tests run in headless Chromium with an isolated browser context for each test.

| Command | Test scope | HTML report |
|---|---|---|
| `npm test` | Unit and API tests | `reports/report.html` |
| `npm run test:ui` | UI functional tests | `reports/ui/report.html` |

UI tests use a separate Jest configuration (`jest.ui.config.js`).
UI-specific Docker and CI/CD execution is not configured yet.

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

## Historical Docker Test Execution Results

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
## CI/CD Pipeline

The CI/CD pipeline is implemented using GitHub Actions.

### Workflow Triggers

- Push
- Pull Request
- Manual execution (workflow_dispatch)

### Pipeline Architecture

| Job | Responsibility |
|---|---|
| code-style | Prettier formatting check |
| type-check | TypeScript type checking |
| test | Jest tests and HTML report generation |
| deploy | HTML report publication to GitHub Pages |
| notification | Telegram notifications with execution results |

Code formatting, TypeScript checks, and automated tests run independently and in parallel.

Deployment requires successful completion of all three jobs.

HTML reports are uploaded as artifacts even when tests fail, provided that the report is generated. Artifacts are retained for 14 days.

Deployment and Telegram notifications are enabled for the `develop` and `task/ci-cd` branches, excluding pull request events.

### GitHub Pages

[Latest published HTML Test Report](https://irina-miroshnikova.github.io/otus-js-aqa/)

Only reports from successful quality checks and test runs are published.

### Telegram Integration

Notifications include:

- Pipeline status
- Repository and branch
- Code style status
- TypeScript check status
- Test execution status
- Deployment status
- Workflow run link
- HTML report link after successful deployment

### Security Configuration

Telegram credentials are stored in GitHub Repository Secrets:

- `TELEGRAM_BOT_TOKEN`
- `TELEGRAM_CHAT_ID`

Secret values are not stored in the repository.

Deployment is restricted to selected branches.

### Pipeline Validation
Initial validation results before splitting the code-quality job:
| Scenario | Code Quality | Tests | Deploy | Notification | Result |
|---|---|---|---|---|---|
| Positive | Success | Success | Success | Success | Passed |
| Negative | Success | Failure | Skipped | Success | Passed |
| Recovery | Success | Success | Success | Success | Passed |

Execution evidence:

- [Positive scenario — CI #7](https://github.com/irina-miroshnikova/otus-js-aqa/actions/runs/49123539162)
- [Negative scenario — CI #8](https://github.com/irina-miroshnikova/otus-js-aqa/actions/runs/49124312745)
- [Recovery scenario — CI #9](https://github.com/irina-miroshnikova/otus-js-aqa/actions/runs/49124503058)

The negative scenario was verified using a temporary test with an intentionally failing assertion.

The temporary test was removed after validation.

Final recovery results:

- Test Suites: 3/3 passed
- Tests: 31/31 passed
- HTML report generated and uploaded
- GitHub Pages deployment successful
- Telegram notification delivered

### Parallel Checks Validation

CI #14 confirmed that a Prettier formatting failure does not block TypeScript checks or Jest tests. The HTML report artifact was successfully uploaded.

### Current Limitations

- Manual execution is configured but has not been verified because the workflow is not yet available in the default branch.
- API tests depend on the availability of an external service.
- GitHub Pages displays the latest successfully published report.
- Public reports must not contain sensitive data.
