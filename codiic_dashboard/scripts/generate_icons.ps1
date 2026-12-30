$ErrorActionPreference = "Stop"
node (Join-Path $PSScriptRoot "generate-brand-icons.cjs")
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
