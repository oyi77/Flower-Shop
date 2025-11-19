#!/usr/bin/env node
/**
 * Generate env.json from .env file
 * This script reads .env and creates env.json for frontend to use
 * 
 * Usage: node scripts/generate-env.js
 */

const fs = require('fs');
const path = require('path');

const ENV_FILE = path.join(__dirname, '../.env');
const OUTPUT_FILE = path.join(__dirname, '../env.json');

function generateEnvJson() {
  console.log('🔧 Generating env.json from .env file...\n');

  // Check if we're in Railway (production) and env.json already exists
  // Railway generates env.json during build phase, so don't overwrite it
  if (process.env.RAILWAY_ENVIRONMENT || process.env.RAILWAY_SERVICE_NAME) {
    if (fs.existsSync(OUTPUT_FILE)) {
      console.log('✅ Running in Railway. env.json already exists from build phase.');
      console.log('   Skipping generation to preserve Railway configuration.\n');
      return;
    }
  }

  // Check if .env exists
  if (!fs.existsSync(ENV_FILE)) {
    console.log('⚠️  .env file not found. Creating from .env.example...');
    
    // Try to copy from .env.example
    const exampleFile = path.join(__dirname, '../.env.example');
    if (fs.existsSync(exampleFile)) {
      fs.copyFileSync(exampleFile, ENV_FILE);
      console.log('✅ Created .env from .env.example');
      console.log('📝 Please edit .env with your values\n');
    } else {
      console.log('❌ .env.example not found either');
      console.log('💡 Creating default .env...\n');
      
      // Create default .env
      const defaultEnv = `# Frontend Environment Variables
VITE_API_URL=http://localhost:3001/api
VITE_API_TIMEOUT=10000
`;
      fs.writeFileSync(ENV_FILE, defaultEnv);
      console.log('✅ Created default .env file\n');
    }
  }

  // Read .env file
  const envContent = fs.readFileSync(ENV_FILE, 'utf8');
  const env = {};

  // Parse .env file
  envContent.split('\n').forEach(line => {
    line = line.trim();
    
    // Skip comments and empty lines
    if (!line || line.startsWith('#')) {
      return;
    }

    // Parse KEY=VALUE
    const match = line.match(/^([^=]+)=(.*)$/);
    if (match) {
      const key = match[1].trim();
      let value = match[2].trim();
      
      // Remove quotes if present
      if ((value.startsWith('"') && value.endsWith('"')) ||
          (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }
      
      env[key] = value;
    }
  });

  // Write env.json
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(env, null, 2));
  
  console.log('✅ Generated env.json:');
  console.log(JSON.stringify(env, null, 2));
  console.log('\n✅ Done! Frontend can now use these environment variables.');
}

generateEnvJson();

