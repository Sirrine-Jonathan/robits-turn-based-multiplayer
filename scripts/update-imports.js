#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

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

console.log('Updating imports...');
updateImports(path.join(__dirname, '../apps/api/src'));
console.log('Import updates complete!');
