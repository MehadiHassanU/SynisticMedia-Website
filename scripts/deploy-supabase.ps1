<#
.SYNOPSIS
  Deploy the Supabase lead pipeline (secrets -> submit-lead function -> migration).

.DESCRIPTION
  One-time prerequisite (browser OAuth, ~1 min):
      npx supabase login
  Then run from the repo root:
      .\scripts\deploy-supabase.ps1
      .\scripts\deploy-supabase.ps1 -DevNoTurnstile   # local testing only, never prod

  The project ref is derived from VITE_SUPABASE_URL in .env.local.
  Secrets are prompted interactively and never written to disk or the repo.
  Order follows docs/lead-pipeline.md: function live first, then the
  lockdown migration (db push), so the form never breaks mid-deploy.
#>
param(
  [switch]$DevNoTurnstile,
  [switch]$SkipDbPush
)

$ErrorActionPreference = "Stop"

function Invoke-Supabase {
  param([string[]]$ArgsList)
  # PS 5.1 turns native stderr (npm notices) into a terminating error under
  # Stop; Continue + explicit exit-code check is the reliable pattern.
  $oldPref = $ErrorActionPreference
  $ErrorActionPreference = "Continue"
  & npx -y supabase @ArgsList
  $code = $LASTEXITCODE
  $ErrorActionPreference = $oldPref
  if ($code -ne 0) { throw "supabase $($ArgsList -join ' ') failed (exit $code)" }
}

# --- Project ref from .env.local -------------------------------------------
$envFile = Join-Path $PSScriptRoot "..\.env.local"
if (-not (Test-Path $envFile)) { throw ".env.local not found - copy .env.example and set VITE_SUPABASE_URL first." }
$urlLine = Get-Content $envFile | Where-Object { $_ -match "^VITE_SUPABASE_URL=(.+)$" } | Select-Object -First 1
if (-not $urlLine -or $urlLine -notmatch "https://([a-z0-9]+)\.supabase\.co") {
  throw "Could not parse a *.supabase.co URL from .env.local (VITE_SUPABASE_URL)."
}
$projectRef = $Matches[1]
Write-Host "Project ref: $projectRef"

# --- Login check (must happen before any hosted change) ---------------------
$oldPref = $ErrorActionPreference
$ErrorActionPreference = "Continue"
& npx -y supabase projects list --output-format json 2>$null | Out-Null
$code = $LASTEXITCODE
$ErrorActionPreference = $oldPref
if ($code -ne 0) {
  throw "Not logged in. Run 'npx supabase login' (browser OAuth) once, then re-run this script."
}
Write-Host "Logged in."

# --- Link -------------------------------------------------------------------
Invoke-Supabase @("link", "--project-ref", $projectRef)

# --- Secrets ----------------------------------------------------------------
$origins = "https://synisticmedia.com,https://www.synisticmedia.com,http://localhost:5173"
if ($DevNoTurnstile) {
  Write-Warning "Dev mode: ALLOW_NO_TURNSTILE=true (NEVER set this in production)."
  Invoke-Supabase @("secrets", "set", "ALLOW_NO_TURNSTILE=true", "ALLOWED_ORIGINS=$origins")
} else {
  $secure = Read-Host "Paste TURNSTILE_SECRET (hidden, Enter to skip)" -AsSecureString
  $bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
  try {
    $plain = [Runtime.InteropServices.Marshal]::PtrToStringAuto($bstr)
    $secretArgs = @("secrets", "set", "ALLOWED_ORIGINS=$origins")
    if ($plain) { $secretArgs += "TURNSTILE_SECRET=$plain" }
    else { Write-Warning "No secret entered - function will reject every submit (403) until TURNSTILE_SECRET is set." }
    Invoke-Supabase $secretArgs
  } finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
  }
}

# --- Function, then lockdown migration --------------------------------------
Invoke-Supabase @("functions", "deploy", "submit-lead", "--no-verify-jwt")
if (-not $SkipDbPush) {
  Invoke-Supabase @("db", "push", "--yes")
}

# --- Verify: deployed function answers 405 to GET (404 = not deployed) -----
try {
  Invoke-WebRequest -Uri "https://$projectRef.supabase.co/functions/v1/submit-lead" -UseBasicParsing -TimeoutSec 15 | Out-Null
  $status = 200
} catch {
  $status = [int]$_.Exception.Response.StatusCode
}
if ($status -eq 405) {
  Write-Host "OK: submit-lead is deployed (405 on GET = method guard reached)."
} else {
  Write-Warning "submit-lead returned HTTP $status (expected 405). Check Edge Function logs in the dashboard."
}

Write-Host ""
Write-Host "Remaining manual steps:"
Write-Host "  1. Add the public Turnstile site key as VITE_TURNSTILE_SITE_KEY in .env.local"
Write-Host "  2. Add VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY / VITE_TURNSTILE_SITE_KEY to your production host env, then rebuild/redeploy"
Write-Host "  3. Submit the localhost form and confirm a row in the leads table (dashboard -> Table Editor)"
