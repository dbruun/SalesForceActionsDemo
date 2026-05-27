# Salesforce GitHub Actions Demo

This repository is a demo for showing how GitHub Actions can automate Salesforce deployments across multiple Salesforce environments using both GitHub-hosted and self-hosted runners.

## What the demo shows

- A pull request validation path that checks the source before promotion.
- A manual deployment path that targets a specific Salesforce environment.
- Two separate pipeline variants: GitHub-hosted and self-hosted.
- GitHub Environments used as the control point for `dev`, `uat`, and `prod`.
- Environment-specific secrets so the same workflow can deploy to different orgs.
- Production approval gates controlled in GitHub, not in the workflow file.

## Recommended environment model

Use GitHub Environments named `dev`, `uat`, and `prod`.

Store the same secret names in each environment:

- `SF_CLIENT_ID`
- `SF_USERNAME`
- `SF_INSTANCE_URL`
- `SF_JWT_KEY_B64`

For production, configure required reviewers in the GitHub Environment settings so the job pauses before deployment.

## Salesforce org mapping

This demo assumes one Salesforce org per promotion stage.

- `dev` is a lower sandbox used for quick validation.
- `uat` is a higher sandbox used for business testing.
- `prod` is the production org.

If your customer uses scratch orgs for development, the same workflow still works. You would just point the `dev` environment at a scratch org or a developer sandbox and keep the higher environments mapped to sandboxes and production.

## How the workflow works

1. GitHub Actions logs in to the target org with JWT auth.
2. The workflow validates or deploys the `force-app` source directory.
3. Test levels change by environment so production gets stricter checks.
4. GitHub Environment approvals protect production promotion.

## Files in this demo

- [GitHub-hosted validation workflow](.github/workflows/validate-github-hosted.yml)
- [GitHub-hosted deployment workflow](.github/workflows/deploy-github-hosted.yml)
- [Self-hosted validation workflow](.github/workflows/validate.yml)
- [Self-hosted deployment workflow](.github/workflows/deploy.yml)
- [Deployment flow diagram](docs/deployment-flow.md)
- [Runner comparison](docs/runner-comparison.md)
- [Self-hosted runner setup](docs/self-hosted-runner.md)
- [Setup guide](docs/setup-guide.md)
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
5. Run a manual deployment from the Actions tab.

## Demo paths

Use the GitHub-hosted workflows if you want the simplest story: GitHub gives you the runner, and the job just deploys.

Use the self-hosted workflows if you want to show control, network access into your environment, or a runner that lives inside your boundary.

## Demo talk track

This repo is designed to answer the big question: how do Salesforce environments fit into GitHub Actions?

The answer is to treat each Salesforce org as a deployment target and let GitHub Environments own the secrets, approvals, and promotion flow. The workflow stays the same; only the target environment changes.
