# Installation

## SSH Setup

- to install this NPM module from this repository, we have to configure any pipeline to access the repo over SSH

### Steps

- create a private key

```
ssh-keygen -t ed25519 -b 4096 -C "{user@domain.com}" -f config
ssh-keygen -t ed25519 -b 4096 -C "vipul.desai@leadsquared.com" -f config
```

- copy the content of config (private key) and add to enviornment variable (example BITBUCKET_SSH_KEY)
  - example of private key

```
-----BEGIN OPENSSH PRIVATE KEY-----
b3BlbnNzaC1rZXktdjEAAAAABG5vbmUAAAAEbm9uZQAAAAAAAAABAAAAMwAAAAtzc2gtZW
QyNTUxOQAAACBkkWb9D...lc2FpQGxlYWRzcXVhcmVkLmNvbQEC
-----END OPENSSH PRIVATE KEY-----
```

- for AWS Code build go to CodeBuild -> Pipeline CodePipeline -> Pipeline -> `<select the pipeline name>` -> Edit -> `Go to the stage (Edit: Build)` -> Edit Stage -> Click the pencil icon -> Environment variables - optional -> `Add the env variable as plaintext` -> Save and again save at the top
- or copy the private key to the repository which will be installing this NPM module or fetch the file from some location
- before the NPM installation, add below commands to build script

```
- echo "$BITBUCKET_SSH_KEY" > ~/.ssh/id_rsa
- chmod 600 ~/.ssh/id_rsa
- ssh-keyscan bitbucket.org >> ~/.ssh/known_hosts
- echo "Installing npm dependencies"
- npm install git+ssh://git@bitbucket.org/<username>/<repository-name>.git
```
