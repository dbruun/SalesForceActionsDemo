# GitHub-Hosted Setup Guide

This guide explains how to run the Salesforce deployment demo on GitHub-hosted runners.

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

## 3. Map environments to orgs

Use one org per stage:

- `dev` -> developer sandbox or scratch org
- `prod` -> production org

## 4. Run the GitHub-hosted workflows

Use these workflows:

- `.github/workflows/validate-github-hosted.yml` for pull request validation.
- `.github/workflows/deploy-dev-github-hosted.yml` for automatic deployment to dev on push to `develop`.
- `.github/workflows/deploy-prod-github-hosted.yml` for automatic deployment to prod on push to `main`.

The GitHub-hosted pipeline runs on `ubuntu-latest`.

Validation runs on pull requests. Deployments trigger automatically when code is pushed to the matching branch.

## 5. Demo talk track

The key message for this path is operational simplicity: GitHub provides the runner, and your workflow handles Salesforce auth, deploy, and approvals.
