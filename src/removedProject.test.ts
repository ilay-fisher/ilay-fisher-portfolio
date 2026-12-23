/** Guard: the Drone Sandbox project was removed (owner, 2026-12-23). Nothing that ships may bring it back. */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { NAV_ITEMS } from './components/Nav/Nav';
import { caseStudies } from './content/caseStudies';
import { projects } from './content/projects';
import { parseRoute } from './lib/route';
import { buildCatalogue } from './sections/Hero/logic/catalogue';

const BANNED = /drone|obstacle-avoidance|quadcopter/i;
const SELF = 'removedProject.test.ts';

const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)],
  );

describe('removed project', () => {
  it('is in no content, nav item or hero piece', () => {
    const pieces = (['desktop', 'mobile'] as const).flatMap((bp) => buildCatalogue(bp));
    expect(JSON.stringify([projects, caseStudies, NAV_ITEMS, pieces])).not.toMatch(BANNED);
  });

  it('has no route: its old address is not found', () => {
    expect(parseRoute('/work/drone')).toEqual({ kind: 'notfound' });
  });

  it('is named by no source file, public file or page head', () => {
    const files = ['index.html', ...walk('src'), ...walk('public'), ...walk('e2e')].filter(
      (f) => !f.endsWith(SELF),
    );
    expect(files.filter((f) => BANNED.test(f))).toEqual([]);
    expect(files.filter((f) => BANNED.test(readFileSync(f, 'utf8')))).toEqual([]);
  });
});
