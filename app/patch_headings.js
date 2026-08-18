import fs from 'fs';
import path from 'path';

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf-8');
  let original = content;
  content = content.replace(/text-3xl font-bold/g, 'page-title');
  content = content.replace(/text-2xl font-bold/g, 'page-title');
  content = content.replace(/text-xl font-bold/g, 'section-title');
  content = content.replace(/text-2xl font-black font-mono/g, 'page-title font-mono');
  content = content.replace(/text-4xl/g, 'page-title');
  
  // also clean up any floating bg colors for inner cards
  content = content.replace(/bg-blue-50\/60/g, 'bg-white');
  content = content.replace(/bg-slate-50\/60/g, 'bg-white');

  if (content !== original) {
    fs.writeFileSync(filePath, content);
  }
}

function traverse(dir) {
  fs.readdirSync(dir).forEach(file => {
    let fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      traverse(fullPath);
    } else if (fullPath.endsWith('.tsx')) {
      processFile(fullPath);
    }
  });
}

traverse('src');
