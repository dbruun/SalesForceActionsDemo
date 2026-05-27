# Runner Comparison

```mermaid
flowchart LR
    A[Pull Request or Manual Trigger] --> B{Which pipeline?}
    B --> C[GitHub-hosted Runner]
    B --> D[Self-hosted Runner]

    C --> C1[ubuntu-latest]
    C1 --> C2[GitHub manages the VM]
    C2 --> C3[Best for simplest demo]

    D --> D1[linux x64 self-hosted label]
    D1 --> D2[You manage the VM or container host]
    D2 --> D3[Best for controlled enterprise network]

    C3 --> E[Same Salesforce CLI deployment logic]
    D3 --> E
```

## How to explain it

Both pipelines use the same Salesforce auth model, GitHub Environments, and deployment commands.

The only real difference is where the job runs:

- GitHub-hosted: GitHub gives you the machine.
- Self-hosted: you give GitHub a machine.

That makes this a clean demo because the Salesforce deployment logic does not change, only the runner strategy does.
