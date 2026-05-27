# GitHub-Hosted Setup Guide

This guide explains how to run the Salesforce deployment demo on GitHub-hosted runners. GitHub provides the runner infrastructure, so there is no VM or host to manage.

## 1. Create GitHub Environments

Create two environments in the GitHub repository settings.

1. Go to `Settings` -> `Environments` -> `New environment`.
2. Create an environment named `dev`.
3. Repeat and create an environment named `prod`.

### 1.1 Add secrets to each environment

Add these four secrets to both the `dev` and `prod` environments:

| Secret name | Value |
| --- | --- |
| `SF_CLIENT_ID` | Connected app consumer key for the target org |
| `SF_USERNAME` | Salesforce username for the target org |
| `SF_INSTANCE_URL` | Login URL or My Domain URL for that org (e.g. `https://login.salesforce.com` or `https://mycompany.my.salesforce.com`) |
| `SF_JWT_KEY_B64` | Base64-encoded private key used for the JWT bearer flow |

Each environment gets its own values, so `dev` secrets point to the dev org and `prod` secrets point to the production org.

### 1.2 Configure production protection rules

For the `prod` environment, add protection rules:

1. Open the `prod` environment in `Settings` -> `Environments`.
2. Check `Required reviewers` and add one or more approvers.
3. Optionally add a wait timer to enforce a delay before production deploys start.

The `dev` environment does not need reviewers or wait timers.

## 2. Create the Salesforce connected app

Each target org needs a connected app configured for the JWT bearer flow so GitHub Actions can authenticate without interactive login.

### 2.1 Create a self-signed certificate and private key

Generate a certificate and key pair. The private key stays in GitHub; the certificate goes into Salesforce.

```bash
openssl req -x509 -sha256 -nodes -days 365 \
  -newkey rsa:2048 \
  -keyout server.key \
  -out server.crt \
  -subj "/CN=GitHubActionsDeploy"
```

### 2.2 Base64-encode the private key

Encode the private key so it can be stored as a GitHub secret:

```bash
base64 -w 0 server.key
```

Copy the output. This is the value for `SF_JWT_KEY_B64`.

### 2.3 Create the connected app in Salesforce

1. In Salesforce Setup, search for `App Manager` and click `New Connected App`.
2. Fill in the basic info (name, contact email).
3. Under `API (Enable OAuth Settings)`:
   - Check `Enable OAuth Settings`.
   - Set the callback URL to `https://login.salesforce.com/services/oauth2/callback` (not used by JWT flow but required).
   - Check `Use digital signatures` and upload `server.crt`.
   - Add these OAuth scopes: `Manage user data via APIs (api)`, `Perform requests at any time (refresh_token, offline_access)`.
4. Save the connected app.

### 2.4 Pre-authorize the connected app

1. In Salesforce Setup, go to `Manage Connected Apps` or `Connected Apps`.
2. Click `Manage` on the connected app you just created.
3. Under `OAuth Policies`, set `Permitted Users` to `Admin approved users are pre-authorized`.
4. Under `Profiles` or `Permission Sets`, assign the profile or permission set of the deployment user.

### 2.5 Collect the secret values

| Secret | Where to find it |
| --- | --- |
| `SF_CLIENT_ID` | Connected app detail page -> `Consumer Key` |
| `SF_USERNAME` | The Salesforce username of the deployment user (e.g. `deploy@mycompany.com`) |
| `SF_INSTANCE_URL` | Your org's login URL: `https://login.salesforce.com` for production, `https://test.salesforce.com` for sandboxes, or your My Domain URL |
| `SF_JWT_KEY_B64` | The base64-encoded `server.key` output from step 2.2 |

Repeat the connected app setup for each target org (dev and prod) and store the corresponding values in the matching GitHub Environment.

## 3. Map environments to orgs

Use one org per stage:

- `dev` -> developer sandbox or scratch org
- `prod` -> production org

Recommended mapping details:

- Keep each stage pinned to a single, stable target org. Do not reuse one org for multiple stages.
- Give each org a deployment identity with only the permissions required for metadata deployment and validation.
- Store credentials per environment in GitHub environment secrets so workflow approvals and secrets are scoped correctly.

Suggested stage intent:

- `dev`: fast validation and feature testing. Lower blast radius, frequent deploys.
- `prod`: controlled production promotion with required reviewers and stricter change windows.

Practical naming convention:

- GitHub environments: `dev`, `prod`
- Salesforce aliases (example): `sf-dev`, `sf-prod`

Example environment-to-org matrix:

| GitHub environment | Org type | Typical purpose | Approval model |
| --- | --- | --- | --- |
| `dev` | Developer sandbox or scratch org | Feature validation, fast feedback | No manual approval |
| `prod` | Production org | Live deployment | Required reviewer gate |

## 4. Run the GitHub-hosted workflows

Use these workflows:

- `.github/workflows/validate-github-hosted.yml` for pull request validation.
- `.github/workflows/deploy-dev-github-hosted.yml` for automatic deployment to dev on push to `develop`.
- `.github/workflows/deploy-prod-github-hosted.yml` for automatic deployment to prod on push to `main`.

The GitHub-hosted pipeline runs on `ubuntu-latest`. GitHub provisions a fresh VM for each job and disposes it after the run completes.

### 4.1 Branch-to-environment flow

| Branch | Trigger | Environment | Test level |
| --- | --- | --- | --- |
| Any branch (PR) | Pull request opened or updated | Validation only | `RunLocalTests` |
| `develop` | Push / merge | `dev` | `NoTestRun` |
| `main` | Push / merge | `prod` | `RunLocalTests` |

### 4.2 Verify the pipeline

1. Create a feature branch off `develop`.
2. Open a pull request targeting `develop`. Confirm the validation workflow runs.
3. Merge to `develop`. Confirm the dev deploy workflow runs and succeeds.
4. When ready, merge `develop` into `main`. Confirm the prod deploy workflow triggers and pauses for reviewer approval (if configured).

### 4.3 What GitHub-hosted gives you

- No infrastructure to provision, patch, or monitor.
- Fresh environment on every run, so no state leaks between jobs.
- GitHub manages scaling, availability, and tool pre-installation.
- The tradeoff is that you cannot customize the host OS or reach private network resources without additional configuration.


