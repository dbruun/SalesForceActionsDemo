# Self-Hosted Runner Setup

This demo assumes the GitHub Actions jobs run on a self-hosted runner.

## Why use a self-hosted runner here

- Keep the execution environment inside your own network or subscription boundary.
- Control the exact tool versions available to the deployment job.
- Make it easier to reach internal Salesforce-related resources, if needed.

## Minimum runner requirements

- Linux x64 host.
- GitHub Actions runner registered to the repository or organization.
- Node.js 20 or newer.
- `npm` available.
- Bash shell available.
- Network access to GitHub and the target Salesforce orgs.

## What network access to GitHub means

The runner normally makes outbound HTTPS calls to GitHub. Port 443 is the standard HTTPS port, so that is the path GitHub Actions uses for encrypted web traffic, job orchestration, source checkout, and downloading actions and artifacts. You do not usually open an inbound port to the runner for GitHub Actions jobs.

If your network team allows destinations by domain name, the runner should be able to reach at least:

- `github.com` and `api.github.com` for repository metadata and workflow coordination.
- `codeload.github.com` for repository source downloads.
- `objects.githubusercontent.com` and `objects-origin.githubusercontent.com` for source and release asset retrieval.
- `pkg.actions.githubusercontent.com` for Actions runtime content in some environments.
- `results-receiver.actions.githubusercontent.com`, `runner-auth.actions.githubusercontent.com`, `vstoken.actions.githubusercontent.com`, and `launch.actions.githubusercontent.com` for Actions job execution and result handling.
- `*.actions.githubusercontent.com` as a broader Actions allowlist when your firewall supports wildcards.

If your environment uses a proxy or firewall, allow outbound TCP 443 to those endpoints or to the GitHub IP ranges your security team approves.

If your team requires IP allowlisting instead of domains, GitHub publishes the current ranges through the Meta API at `https://api.github.com/meta`. The relevant entry for hosted runners is the `actions` set, and for macOS runners the `actions_macos` set. GitHub changes those ranges over time, so treat the Meta API as the source of truth rather than hard-coding a static list.

GitHub's current guidance is to prefer domain-based access over raw IP allowlists when possible, because the IP ranges are large and change over time.

The runner also needs outbound access to:

- the Salesforce login and instance URL for the target org,
- the npm registry if you install the Salesforce CLI during the job,
- any internal services the deployment job must call.

If the runner cannot reach GitHub, the job will not start cleanly because it cannot fetch the workflow job payload, checkout the repository, or download action packages.

## Suggested runner labels

Use a runner with these labels:

- `self-hosted`
- `linux`
- `x64`

If you want to isolate Salesforce jobs, add a custom label such as `salesforce` and update the workflow `runs-on` clause accordingly.

## Operational notes

- Patch the host regularly.
- Decide whether the Salesforce CLI is installed on the host or installed inside each job.
- Keep secrets out of the runner filesystem unless they are required for the job.
- Restrict runner registration to trusted repositories or runner groups.
