# Devansh Prajapati

[View my portfolio](https://dar3d3v1l.github.io/)


## Open source cards

Add or remove entries manually in `data/contributions.yaml`. Keep each primary
GitHub URL unique. Set `merged` (YYYY-MM-DD) or `status` for offline previews.
For a reported issue, use its issue URL first and link the maintainer's fix
in `related.url`. For your own PR, put the PR first and optionally link its issue.

Pages refreshes the listed statuses on pushes to main, manual runs, and at
00:17, 06:17, 12:17 and 18:17 UTC. Merge dates use UTC. A scheduled run skips
publishing when the generated homepage matches the live page. API errors stop
the build, leaving the previous deployment in place. No status commits are made.

For a local refresh with Python 3.11+ and PyYAML 6.0.3, run
`python scripts/contribution_status.py > data/contributionStatus.json`
before building with Hugo. The generated file is ignored by Git.
