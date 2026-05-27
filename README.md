# Salesforce GitHub Actions Demo

This repository is a demo for showing how GitHub Actions can automate Salesforce deployments across multiple Salesforce environments using both GitHub-hosted and self-hosted runners.

## What the demo shows

- A pull request validation path that checks the source before promotion.
- Automatic deployment to dev on push to `develop` and to prod on push to `main`.
- Two separate pipeline variants: GitHub-hosted and self-hosted.
- GitHub Environments used as the control point for `dev` and `prod`.
- Environment-specific secrets so each workflow deploys to the correct org.
- Production approval gates controlled in GitHub, not in the workflow file.

## Recommended environment model

Use GitHub Environments named `dev` and `prod`.

Store the same secret names in each environment:

- `SF_CLIENT_ID`
- `SF_USERNAME`
- `SF_INSTANCE_URL`
- `SF_JWT_KEY_B64`

For production, configure required reviewers in the GitHub Environment settings so the job pauses before deployment.

## Salesforce org mapping

This demo assumes one Salesforce org per promotion stage.

- `dev` is a lower sandbox used for quick validation.
- `prod` is the production org.

If your customer uses scratch orgs for development, the same workflow still works. You would just point the `dev` environment at a scratch org or a developer sandbox.

## How the workflow works

1. GitHub Actions logs in to the target org with JWT auth.
2. The workflow deploys the `force-app` source directory.
3. Test levels change by environment so production gets stricter checks.
4. GitHub Environment approvals protect production promotion.
5. Pushes to `develop` deploy to dev; pushes to `main` deploy to prod.

## Files in this demo

- [GitHub-hosted validation workflow](.github/workflows/validate-github-hosted.yml)
- [GitHub-hosted dev deployment workflow](.github/workflows/deploy-dev-github-hosted.yml)
- [GitHub-hosted prod deployment workflow](.github/workflows/deploy-prod-github-hosted.yml)
- [Self-hosted validation workflow](.github/workflows/validate.yml)
- [Self-hosted dev deployment workflow](.github/workflows/deploy-dev.yml)
- [Self-hosted prod deployment workflow](.github/workflows/deploy-prod.yml)
- [Deployment flow diagram](docs/deployment-flow.md)
- [Runner comparison](docs/runner-comparison.md)
- [Self-hosted runner setup](docs/self-hosted-runner.md)
- [Setup guide index](docs/setup-guide.md)
- [GitHub-hosted setup guide](docs/setup-guide-github-hosted.md)
- [Self-hosted setup guide](docs/setup-guide-self-hosted.md)
- [Salesforce project config](sfdx-project.json)
- [Deployment manifest](manifest/package.xml)
- [Sample Apex class](force-app/main/default/classes/DeploymentDemoController.cls)
- [Sample Apex test](force-app/main/default/classes/DeploymentDemoControllerTest.cls)
- [Sample LWC](force-app/main/default/lwc/deploymentDemo)

## Local setup

1. Install Node.js 20 or newer.
2. Choose which pipeline you want to demo: GitHub-hosted or self-hosted.
3. If you choose self-hosted, set up a Linux x64 runner and review [the runner setup notes](docs/self-hosted-runner.md).
4. Add your Salesforce org auth details to the matching GitHub Environment.
5. Push to `develop` to deploy to dev, or push to `main` to deploy to prod.

## Demo paths

Use the GitHub-hosted workflows if you want the simplest story: GitHub gives you the runner, and the job just deploys.

Use the self-hosted workflows if you want to show control, network access into your environment, or a runner that lives inside your boundary.

## Demo talk track

This repo is designed to answer the big question: how do Salesforce environments fit into GitHub Actions?

The answer is to treat each Salesforce org as a deployment target and let GitHub Environments own the secrets, approvals, and promotion flow. Each branch has its own deploy workflow; only the target environment changes.
