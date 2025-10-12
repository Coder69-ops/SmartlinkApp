#!/usr/bin/env node
/*
  Codemod: replace emoji literals in JSX with Icon component
  - Uses ts-morph to parse and transform files under src/
  - Only touches JSX text and simple prop string values inside JSX
  - Inserts `import { Icon } from '@/components/ui'` if missing
  - Produces report: emoji-replacement-report.json

  Usage: node ./scripts/replace-emoji.ts
*/

import fs from 'fs';
import path from 'path';
import { Project, SyntaxKind, QuoteKind } from 'ts-morph';

const ROOT = path.resolve(process.cwd());
const SRC = path.join(ROOT, 'src');

const mapping: Record<string, string> = {
  '🎨': 'Palette',
  '🤖': 'Robot',
  '📊': 'BarChart3',
  '🔗': 'Link',
  '⚡': 'Zap',
  '🎯': 'Target',
  '🛒': 'ShoppingCart',
  '🚀': 'Rocket',
  '🏢': 'Building',
  '🍕': 'Tag', // ambiguous, default to Tag and flag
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
  '💖': 'Heart',
};

const ambiguousDefaults = new Set(['🍕','🎪']);

const report: {
  replaced: Array<{ file: string; loc: number; emoji: string; icon: string; note?: string }>;
  ambiguous: Array<{ file: string; loc: number; emoji: string; suggested: string }>;
  errors: Array<{ file: string; error: string }>;
} = { replaced: [], ambiguous: [], errors: [] };

function findFiles(dir: string, exts = ['.tsx', '.jsx']) {
  const out: string[] = [];
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      out.push(...findFiles(full, exts));
    } else if (exts.includes(path.extname(full))) {
      out.push(full);
    }
  }
  return out;
}

function emojiRegex() {
  // match common emoji ranges used in repo (simple)
  return /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
}

async function run() {
  const project = new Project({
    tsConfigFilePath: path.join(ROOT, 'tsconfig.json'),
    skipAddingFilesFromTsConfig: true,
    manipulationSettings: { quoteKind: QuoteKind.Single },
  });

  const files = findFiles(SRC);

  for (const file of files) {
    try {
      const source = project.addSourceFileAtPath(file);

      let modified = false;

      // ensure we only modify files that contain any emoji
      if (!emojiRegex().test(source.getFullText())) continue;

      // ensure Icon import exists, else add
      const existingImports = source.getImportDeclarations().some((d) => d.getModuleSpecifierValue().includes("components/ui") || d.getModuleSpecifierValue().includes("@/components/ui"));
      if (!existingImports) {
        // add import at top
        source.addImportDeclaration({ namedImports: ['Icon'], moduleSpecifier: '@/components/ui' });
      }

      // replace JSX text nodes that are a single emoji
      const jsxTexts = source.getDescendantsOfKind(SyntaxKind.JsxText);
      for (const jt of jsxTexts) {
        const txt = jt.getText();
        const trimmed = txt.trim();
        if (trimmed.length > 0 && mapping[trimmed]) {
          const iconName = mapping[trimmed];
          const isAmb = ambiguousDefaults.has(trimmed);

          jt.replaceWithText(`{<Icon name='${iconName}' ${isAmb ? "/* TODO: ambiguous emoji preserved - review */" : ''} decorative />}`);
          modified = true;
          report.replaced.push({ file, loc: jt.getStartLineNumber(), emoji: trimmed, icon: iconName, note: isAmb ? 'ambiguous-default' : undefined });
          if (isAmb) report.ambiguous.push({ file, loc: jt.getStartLineNumber(), emoji: trimmed, suggested: iconName });
        }
      }

      // replace JSX expressions with string literal containing a single emoji: e.g., <span>{'🚀'}</span>
      const jsxExprs = source.getDescendantsOfKind(SyntaxKind.JsxExpression);
      for (const je of jsxExprs) {
        const expr = je.getExpression();
        if (!expr) continue;
        if (expr.getKind() === SyntaxKind.StringLiteral) {
          const val = (expr as any).getLiteralText();
          if (mapping[val]) {
            const iconName = mapping[val];
            const isAmb = ambiguousDefaults.has(val);
            je.replaceWithText(`{<Icon name='${iconName}' ${isAmb ? "/* TODO: ambiguous emoji preserved - review */" : ''} decorative />}`);
            modified = true;
            report.replaced.push({ file, loc: je.getStartLineNumber(), emoji: val, icon: iconName, note: isAmb ? 'ambiguous-default' : undefined });
            if (isAmb) report.ambiguous.push({ file, loc: je.getStartLineNumber(), emoji: val, suggested: iconName });
          }
        }
      }

      // replace JSX attribute initializers like icon: '🎯' within object literals in JSX props (simple heuristic)
      const stringLits = source.getDescendantsOfKind(SyntaxKind.StringLiteral);
      for (const sl of stringLits) {
        const txt = sl.getLiteralText();
        if (mapping[txt]) {
          // only change if the string literal is inside JSX (attribute or child) - check parent chain
          const parent = sl.getParent();
          if (!parent) continue;
          const inJsx = parent.getKindName().toLowerCase().includes('jsx') || parent.getKind() === SyntaxKind.JsxAttribute || parent.getKind() === SyntaxKind.JsxExpression;
          if (!inJsx) continue;
          const iconName = mapping[txt];
          const isAmb = ambiguousDefaults.has(txt);
          // replace the string literal node with an Icon expression
          sl.replaceWithText(`{<Icon name='${iconName}' ${isAmb ? "/* TODO: ambiguous emoji preserved - review */" : ''} decorative />}`);
          modified = true;
          report.replaced.push({ file, loc: sl.getStartLineNumber(), emoji: txt, icon: iconName, note: isAmb ? 'ambiguous-default' : undefined });
          if (isAmb) report.ambiguous.push({ file, loc: sl.getStartLineNumber(), emoji: txt, suggested: iconName });
        }
      }

      if (modified) {
        source.saveSync();
      }
    } catch (err: any) {
      report.errors.push({ file, error: String(err?.message ?? err) });
    }
  }

  const outPath = path.join(ROOT, 'emoji-replacement-report.json');
  fs.writeFileSync(outPath, JSON.stringify(report, null, 2));
  console.log('Codemod complete. Report written to', outPath);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
