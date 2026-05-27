# Self-Hosted Setup Guide

This guide explains how to run the Salesforce deployment demo on self-hosted runners.

## 1. Create GitHub Environments

Create these environments in the GitHub repository:

- `dev`
- `prod`

Add these secrets to each environment:

- `SF_CLIENT_ID`
- `SF_USERNAME`
- `SF_INSTANCE_URL`
- `SF_JWT_KEY_B64`

For `prod`, add required reviewers so production deployments pause for approval.

## 2. Create the Salesforce connected app

Use a connected app with JWT bearer flow enabled.

Secret mapping:

- `SF_CLIENT_ID` is the connected app consumer key.
- `SF_USERNAME` is the Salesforce username for the target org.
- `SF_INSTANCE_URL` is the login URL or My Domain URL for that org.
- `SF_JWT_KEY_B64` is the base64-encoded private key used for the JWT flow.

## 3. Prepare the self-hosted runner

Runner baseline:

- Linux x64 runner host
- GitHub runner registered to the repository or organization
- Node.js 20+
- Bash and `npm`

### 3.1 Provision the host

Use a dedicated Linux VM for the demo runner when possible.

Recommended baseline:

- 2 vCPU, 4 GB RAM, 30+ GB disk
- Ubuntu 22.04 LTS (or another supported Linux distro)
- Outbound internet access on TCP 443 to GitHub and Salesforce endpoints

Create a non-root service account for the runner, for example `github-runner`.

### 3.2 Install required tools

Install core tools on the host:

- `bash`
- `curl`
- `tar`
- `git`
- Node.js 20+
- `npm`

Example (Ubuntu):

```bash
sudo apt-get update
sudo apt-get install -y bash curl tar git ca-certificates

curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

node --version
npm --version
```

### 3.3 Register the runner with GitHub

1. In GitHub, go to your repository: `Settings` -> `Actions` -> `Runners` -> `New self-hosted runner`.
2. Choose `Linux` and `x64`.
3. Follow GitHub's generated commands on the host as the runner user.

Typical command flow:

```bash
mkdir actions-runner && cd actions-runner
curl -o actions-runner-linux-x64.tar.gz -L <github-download-url>
tar xzf ./actions-runner-linux-x64.tar.gz

./config.sh --url <repo-or-org-url> --token <registration-token>
```

During `config.sh`, set:

- runner name: something clear like `sf-runner-01`
- runner group: default or a restricted group
- labels: `self-hosted,linux,x64,salesforce`
- work folder: `_work` (default is fine)

### 3.4 Install and start as a service

Run the runner as a service so it survives host restarts.

```bash
sudo ./svc.sh install
sudo ./svc.sh start
sudo ./svc.sh status
```

After startup, confirm in GitHub that the runner shows as `Idle`.

### 3.5 Verify it can run this pipeline

Before running deployments, verify:

- runner status is `Idle` in GitHub
- host can resolve and reach GitHub over HTTPS
- host can resolve and reach Salesforce instance URLs
- `node --version` and `npm --version` succeed as the runner user

Optional quick checks:

```bash
curl -I https://github.com
curl -I https://api.github.com
```

### 3.6 Hardening and operations checklist

- Use one runner host per trust boundary.
- Restrict runner scope to the minimum repos needed.
- Use ephemeral credentials where possible.
- Patch OS and dependencies regularly.
- Do not store Salesforce secrets on disk outside job scope.
- Monitor service health and disk usage in the runner `_work` directory.

Use these runner labels:

- `self-hosted`
- `linux`
- `x64`

For detailed network and endpoint guidance, see [Self-hosted runner setup](self-hosted-runner.md).

## 4. Map environments to orgs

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
- Runner label strategy: keep a common label set (`self-hosted`, `linux`, `x64`) and add a custom label if you need stage-specific routing.

Example environment-to-org matrix:

| GitHub environment | Org type | Typical purpose | Approval model |
| --- | --- | --- | --- |
| `dev` | Developer sandbox or scratch org | Feature validation, package checks, fast feedback | No manual approval |
| `prod` | Production org | Live deployment | Required reviewer gate |

Promotion guidance:

- Promote the same metadata version from `dev` -> `prod` to reduce drift.
- If environment-specific differences are required, keep them explicit and documented instead of editing directly in target orgs.

## 5. Run the self-hosted workflows

Use these workflows:

- `.github/workflows/validate.yml` for pull request validation.
- `.github/workflows/deploy-dev.yml` for automatic deployment to dev on push to `develop`.
- `.github/workflows/deploy-prod.yml` for automatic deployment to prod on push to `main`.

Validation runs on pull requests. Deployments trigger automatically when code is pushed to the matching branch.

## 6. Demo talk track

The key message for this path is control: GitHub orchestrates the pipeline, but the job runs on infrastructure you own and manage.
