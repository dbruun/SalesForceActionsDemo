# Setup Guide

This guide explains how to wire the demo repo to real Salesforce environments.

## 1. Create GitHub Environments

Create these environments in the GitHub repository:

- `dev`
- `uat`
- `prod`

Add the following secrets to each environment:

- `SF_CLIENT_ID`
- `SF_USERNAME`
- `SF_INSTANCE_URL`
- `SF_JWT_KEY_B64`

For `prod`, add required reviewers so production deployments pause for approval.

## 2. Create the Salesforce connected app

Use a connected app with JWT bearer flow enabled.

The values in GitHub should map like this:

- `SF_CLIENT_ID` is the connected app consumer key.
- `SF_USERNAME` is the Salesforce username for the target org.
- `SF_INSTANCE_URL` is the login URL or My Domain URL for that org.
- `SF_JWT_KEY_B64` is the base64-encoded private key used for the JWT flow.

## 3. Map environments to orgs

Use one org per stage:

- `dev` -> developer sandbox or scratch org
- `uat` -> full or partial sandbox
- `prod` -> production org

This keeps the promotion model simple and easy to explain in a demo.

## 4. Run the workflows

Use the validation workflow on pull requests. It checks the source before anything is deployed.

Use the deployment workflow from the Actions tab when you want to promote to a chosen environment.

There are two workflow sets in this demo:

- The GitHub-hosted set uses `ubuntu-latest`.
- The self-hosted set uses `[self-hosted, linux, x64]`.

Pick one pair for the demo run you want to show, but keep both in the repo so the customer can compare them side by side.

If you select `check_only`, the workflow validates only. If you leave it off, the workflow performs the deployment.

## 5. What to say in the demo

The key story is that Salesforce does not need a custom deployment system for every org. GitHub Actions can manage the pipeline, GitHub Environments can manage the target-specific secrets and approvals, and Salesforce CLI can do the actual deployment.
