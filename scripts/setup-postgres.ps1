# Creates the SaveKart database user and database on a local PostgreSQL instance.
# Default superuser password is "postgres" on many local installs — override if needed.
param(
  [string]$SuperUser = 'postgres',
  [string]$SuperPassword = 'postgres',
  [string]$DbUser = 'savekart',
  [string]$DbPassword = 'savekart',
  [string]$DbName = 'savekart'
)

$psql = 'C:\Program Files\PostgreSQL\17\bin\psql.exe'

if (-not (Test-Path $psql)) {
  Write-Error "psql not found at $psql. Update the path in this script for your PostgreSQL install."
  exit 1
}

$env:PGPASSWORD = $SuperPassword

$sql = @"
DO `$`$ BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = '$DbUser') THEN
    CREATE ROLE $DbUser LOGIN PASSWORD '$DbPassword';
  END IF;
END `$`$;

SELECT 'CREATE DATABASE $DbName OWNER $DbUser'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = '$DbName')\gexec

GRANT ALL PRIVILEGES ON DATABASE $DbName TO $DbUser;
ALTER ROLE $DbUser CREATEDB;
"@

& $psql -U $SuperUser -h localhost -p 5432 -c $sql

if ($LASTEXITCODE -ne 0) {
  Write-Error 'Database setup failed. Check your PostgreSQL superuser password.'
  exit $LASTEXITCODE
}

Write-Host "Database ready: postgresql://${DbUser}:${DbPassword}@localhost:5432/${DbName}"
