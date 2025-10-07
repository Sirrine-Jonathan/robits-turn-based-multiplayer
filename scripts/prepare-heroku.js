#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Copy shared types and utilities directly into API
const sharedSrc = path.join(__dirname, '../packages/shared/src');
const apiShared = path.join(__dirname, '../apps/api/src/shared');

const gameEngineSrc = path.join(__dirname, '../packages/game-engine/src');
const apiGameEngine = path.join(__dirname, '../apps/api/src/game-engine');

const databaseSrc = path.join(__dirname, '../packages/database/src');
const apiDatabase = path.join(__dirname, '../apps/api/src/database');

function copyDir(src, dest) {
  if (!fs.existsSync(src)) return;
  
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }
  
  const files = fs.readdirSync(src);
  
  for (const file of files) {
    const srcPath = path.join(src, file);
    const destPath = path.join(dest, file);
    
    if (fs.statSync(srcPath).isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function updateImports(dir) {
  const files = fs.readdirSync(dir);
  
  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      updateImports(filePath);
    } else if (file.endsWith('.ts') || file.endsWith('.js')) {
      let content = fs.readFileSync(filePath, 'utf8');
      
      // Replace package imports with local imports
      content = content.replace(/from ['"]@robits\/database['"]/g, "from '../database'");
      content = content.replace(/from ['"]@robits\/shared['"]/g, "from '../shared'");
      content = content.replace(/from ['"]@robits\/game-engine['"]/g, "from '../game-engine'");
      
      fs.writeFileSync(filePath, content);
    }
  }
}

console.log('Preparing Heroku deployment...');
copyDir(sharedSrc, apiShared);
copyDir(gameEngineSrc, apiGameEngine);
copyDir(databaseSrc, apiDatabase);

// Copy Prisma schema
const prismaSchema = path.join(__dirname, '../packages/database/prisma/schema.prisma');
const apiPrisma = path.join(__dirname, '../apps/api/prisma');
if (!fs.existsSync(apiPrisma)) {
  fs.mkdirSync(apiPrisma, { recursive: true });
}
fs.copyFileSync(prismaSchema, path.join(apiPrisma, 'schema.prisma'));

console.log('Updating imports...');
updateImports(path.join(__dirname, '../apps/api/src'));

console.log('Heroku preparation complete!');
