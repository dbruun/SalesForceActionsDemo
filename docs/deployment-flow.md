# Deployment Flow

```mermaid
flowchart LR
    A[Push to develop] --> B[GitHub Actions]
    B --> C[dev Environment]

    D[Push to main] --> E[GitHub Actions]
    E --> F[prod Environment]

    B --> G[Salesforce CLI]
    E --> G
    G --> H[JWT Auth]
    H --> I[GitHub Environment Secrets]
    I --> J[Deploy]

    F --> K[Required Reviewers]
    K --> L[Production Deployment]
```

## Demo narrative

The point of this flow is to show that GitHub Actions does not need Salesforce-specific branching logic everywhere. Each branch triggers its own deploy workflow, and GitHub Environments hold the environment-specific secrets and approvals.

- Pushes to `develop` automatically deploy to `dev`.
- Pushes to `main` automatically deploy to `prod`.

For HHS, the important message is that Salesforce environments are just deployment targets, and GitHub controls which target can be reached and when. The runner choice changes the infrastructure model, not the deployment logic.
