#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const ROOT = process.cwd();
const SRC = path.join(ROOT, 'src');

const mapping = {
  '🎨': 'Palette',
  '🤖': 'Robot',
  '📊': 'BarChart3',
  '🔗': 'Link',
  '⚡': 'Zap',
  '🎯': 'Target',
  '🛒': 'ShoppingCart',
  '🚀': 'Rocket',
  '🏢': 'Building',
  '🍕': 'Tag',
  '🎪': 'Tent',
  '📚': 'Book',
  '🔮': 'CrystalBall',
  '🔄': 'RefreshCw',
  '🔒': 'Lock',
  '👆': 'Hand',
  '👥': 'Users',
  '📈': 'TrendingUp',
  '🏆': 'Trophy',
  '☀️': 'Sun',
  '🌙': 'Moon',
  '❤️': 'Heart',
};

const ambiguous = new Set(['🍕','🎪']);

function findFiles(dir, exts = ['.tsx', '.jsx']){
  const out = [];
  for (const name of fs.readdirSync(dir)){
    const full = path.join(dir, name);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) out.push(...findFiles(full, exts));
    else if (exts.includes(path.extname(full))) out.push(full);
  }
  return out;
}

function escapeForRegex(s){
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const report = { replaced: [], ambiguous: [], errors: [] };

function ensureImport(content){
  if (/from\s+['"]@(\/)?components\/ui['"]/m.test(content)) return content;
  // place after first import block
  const m = content.match(/(^import[\s\S]*?;\s*)/m);
  const importStmt = "import { Icon } from '@/components/ui';\n";
  if (m) return content.replace(m[0], m[0] + importStmt);
  return importStmt + content;
}

function replaceInFile(file){
  try{
    let content = fs.readFileSync(file,'utf8');
    let original = content;
    let changed = false;

    for (const [emoji, icon] of Object.entries(mapping)){
      const esc = escapeForRegex(emoji);
      // 1) JSX text: >   EMOJI   <
      const jsxTextRegex = new RegExp(`(>)(\\s*)(${esc})(\\s*)(<)`, 'g');
      content = content.replace(jsxTextRegex, (m,p1,p2,p3,p4,p5)=>{
        changed = true;
        const isAmb = ambiguous.has(emoji);
        const comment = isAmb ? ' /* TODO: ambiguous emoji - review */' : '';
        report.replaced.push({file, emoji, icon, pattern: 'jsx-text'});
        if (isAmb) report.ambiguous.push({file, emoji, suggested: icon});
        return `${p1}{<Icon name='${icon}' decorative />}${p5}`;
      });

      // 2) JSX expression with string literal: { 'EMOJI' }
      const jsxExprRegex = new RegExp(`\{\\s*['\"]${esc}['\"]\\s*\}`, 'g');
      content = content.replace(jsxExprRegex, (m)=>{
        changed = true;
        const isAmb = ambiguous.has(emoji);
        report.replaced.push({file, emoji, icon, pattern: 'jsx-expression'});
        if (isAmb) report.ambiguous.push({file, emoji, suggested: icon});
        return `{<Icon name='${icon}' decorative />}`;
      });

      // 3) object prop: icon: 'EMOJI'  (common pattern)
      const objIconRegex = new RegExp(`(icon\s*:\s*)['\"]${esc}['\"]`, 'g');
      content = content.replace(objIconRegex, (m,p1)=>{
        changed = true;
        const isAmb = ambiguous.has(emoji);
        report.replaced.push({file, emoji, icon, pattern: 'object-icon-prop'});
        if (isAmb) report.ambiguous.push({file, emoji, suggested: icon});
        return `${p1}<Icon name='${icon}' decorative />`;
      });

      // 4) inline occurrences inside text nodes: e.g., Made with ❤️ for
      // Replace only if between characters (naive): whitespace or punctuation around
      const inlineRegex = new RegExp(`(>[^<]*)(${esc})([^>]*<)`, 'g');
      content = content.replace(inlineRegex, (m,p1,p2,p3)=>{
        changed = true;
        report.replaced.push({file, emoji, icon, pattern: 'inline-text'});
        return `${p1}{<Icon name='${icon}' decorative />}${p3}`;
      });
    }

    if (changed){
      content = ensureImport(content);
      fs.writeFileSync(file, content, 'utf8');
    }
  }catch(e){
    report.errors.push({file, error: String(e)});
  }
}

const files = findFiles(SRC);
for (const f of files){
  replaceInFile(f);
}

const outPath = path.join(ROOT, 'emoji-replacement-report-regex.json');
fs.writeFileSync(outPath, JSON.stringify(report, null, 2));
console.log('Regex codemod complete. Report written to', outPath);
