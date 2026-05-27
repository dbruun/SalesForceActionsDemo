# Environment Model

This demo uses GitHub Environments to represent Salesforce deployment stages.

## dev

- Used for fast validation.
- Can point to a developer sandbox or scratch org.
- Uses `NoTestRun` in this demo.
- Triggered automatically on push to `develop`.

## prod

- Used for production deployment.
- Protected by required reviewers in GitHub.
- Uses `RunLocalTests` in this demo.
- Triggered automatically on push to `main`.

## Why GitHub Environments matter

GitHub Environments let you:

- keep org-specific secrets separated,
- require approval before prod deploys,
- give each stage its own deployment rules,
- use dedicated workflows per environment for clear separation.
