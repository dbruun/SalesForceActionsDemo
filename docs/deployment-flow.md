# Deployment Flow

```mermaid
flowchart LR
    A[Pull Request] --> B[GitHub Actions Validation]
    B --> C[dev Environment]
    C --> D[uat Environment]
    D --> E[prod Environment]

    B --> F[Salesforce CLI]
    F --> G[JWT Auth]
    G --> H[GitHub Environment Secrets]
    H --> I[Deploy or Validate]

    E --> J[Required Reviewers]
    J --> K[Production Deployment]
```

## Demo narrative

The point of this flow is to show that GitHub Actions does not need Salesforce-specific branching logic everywhere. The workflow stays generic, and GitHub Environments hold the environment-specific secrets and approvals.

For HHS, the important message is that Salesforce environments are just deployment targets, and GitHub controls which target can be reached and when. The runner choice changes the infrastructure model, not the deployment logic.
