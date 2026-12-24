const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const envFilePath = path.join(root, '.env');
const environmentDirectory = path.join(root, 'src', 'environments');

function readEnvFile() {
  if (!fs.existsSync(envFilePath)) return {};

  const parsed = {};
  const lines = fs.readFileSync(envFilePath, 'utf8').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const separator = line.indexOf('=');
    if (separator < 1) continue;

    const key = line.slice(0, separator).trim();
    let value = line.slice(separator + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    parsed[key] = value;
  }
  return parsed;
}

function requiredValue(key, localValues) {
  const value = process.env[key] || localValues[key];
  if (!value) {
    throw new Error(`Missing ${key}. Set it in Vercel Environment Variables or the local .env file.`);
  }
  return value;
}

function writeEnvironment(fileName, production, values) {
  const source = `export const environment = {
  production: ${production},
  supabaseUrl: ${JSON.stringify(values.supabaseUrl)},
  supabasePublishableKey: ${JSON.stringify(values.supabasePublishableKey)},
};
`;
  fs.writeFileSync(path.join(environmentDirectory, fileName), source, 'utf8');
}

try {
  const localValues = readEnvFile();
  const values = {
    supabaseUrl: requiredValue('SUPABASE_URL', localValues),
    supabasePublishableKey: requiredValue('SUPABASE_PUBLISHABLE_KEY', localValues),
  };
  const parsedUrl = new URL(values.supabaseUrl);
  if (parsedUrl.protocol !== 'https:') {
    throw new Error('SUPABASE_URL must use HTTPS.');
  }
  if (/service[_-]?role|sb_secret/i.test(values.supabasePublishableKey)) {
    throw new Error('Only a Supabase publishable key is allowed in the Angular frontend.');
  }

  fs.mkdirSync(environmentDirectory, { recursive: true });
  writeEnvironment('environment.ts', true, values);
  writeEnvironment('environment.production.ts', true, values);
  writeEnvironment('environment.development.ts', false, values);
  console.log('[wholecraft] Generated Angular environments (public Supabase config only).');
} catch (error) {
  console.error(`[wholecraft] Environment generation failed: ${error.message}`);
  process.exitCode = 1;
}
