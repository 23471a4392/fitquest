// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const COMPONENT_DIR = path.resolve(process.cwd(), 'src/components');
const FORBIDDEN_BLUE_PATTERNS = [
  /\b(?:bg|text|border|from|to|via|ring|shadow)-(?:blue|cyan|sky|indigo)-\d+/i,
  /#38bdf8/i,
  /#0ea5e9/i,
  /#3b82f6/i,
  /#06b6d4/i,
];

describe('Athletic Theme Palette Guardrail (No Blue/Cyan)', () => {
  it('ensures zero blue/cyan Tailwind utility classes or hex codes in UI components', () => {
    const files = fs.readdirSync(COMPONENT_DIR).filter((f) => f.endsWith('.tsx'));
    const violations: string[] = [];

    for (const file of files) {
      const content = fs.readFileSync(path.join(COMPONENT_DIR, file), 'utf8');
      for (const regex of FORBIDDEN_BLUE_PATTERNS) {
        if (regex.test(content)) {
          violations.push(`${file} matched ${regex}`);
        }
      }
    }

    expect(violations).toEqual([]);
  });
});
