import { describe, expect, it } from 'vitest';
import { caseStudies } from './caseStudies';
import { projects } from './projects';

describe('case studies', () => {
  it('has one case study per project, in the same order', () => {
    expect(caseStudies.map((c) => c.id)).toEqual(projects.map((p) => p.id));
  });

  it('has the sections every page renders', () => {
    for (const c of caseStudies) {
      expect(c.metaDescription.length, c.id).toBeGreaterThan(40);
      expect(c.metaDescription.length, c.id).toBeLessThanOrEqual(160);
      expect(c.problem.length, c.id).toBeGreaterThan(0);
      expect(c.built.length, c.id).toBeGreaterThan(0);
      expect(c.how.length, c.id).toBeGreaterThanOrEqual(3);
    }
  });

  it('keeps to the site voice: no exclamation marks, no prices, no phone', () => {
    const text = JSON.stringify(caseStudies);
    expect(text).not.toContain('!');
    expect(text).not.toMatch(/[$€£₪]\s?\d|\d\s?(USD|EUR|NIS|ILS)\b/);
    expect(text).not.toMatch(/\+?\d[\d\s-]{8,}\d/);
  });

  it('only uses numbers that exist in CONTENT.md', () => {
    const find = (id: string) => caseStudies.find((c) => c.id === id)!;
    expect(find('safesurf').numbers?.map((n) => n.value)).toEqual(['50+', '14.2%', '22+', '60+']);
    expect(find('xray').numbers?.map((n) => n.value)).toEqual(['~95%', '43.7%', '4/4']);
  });

  it('describes the drone backend as microservices', () => {
    const d = caseStudies.find((c) => c.id === 'drone')!;
    expect(d.metaDescription).toBe(
      'Drone sandbox: C++17 A* and D* Lite compiled to WebAssembly, replanning a route in real time. React, Fastify microservices and PostgreSQL.',
    );
    expect(d.built[2]).toBe(
      'Fastify microservices behind an API gateway: a scenarios service and a telemetry service, each with its own PostgreSQL database, calling each other over HTTP.',
    );
    expect(d.how).toHaveLength(5);
    expect(d.how[4]).toEqual({
      title: 'Each service owns its data.',
      body: 'Scenarios and telemetry each have their own PostgreSQL database and role. A run that names a scenario is checked with the scenarios service over HTTP, and deleting a scenario tells telemetry to clear the link. Only the gateway is exposed.',
    });
    expect(d.note).toBe(
      'The live demo runs in the browser only. It has no backend, so saving and loading scenarios is off there. The full stack (gateway, two services, PostgreSQL) runs locally with Docker Compose.',
    );
  });

  it('keeps the case studies in project order: SafeSurf, X-Ray, Drone', () => {
    expect(caseStudies.map((c) => c.id)).toEqual(['safesurf', 'xray', 'drone']);
  });

  it('shows the X-Ray token and latency numbers in full', () => {
    const labels = caseStudies.find((c) => c.id === 'xray')!.numbers!.map((n) => n.label);
    expect(labels[0]).toMatch(/2,460 tokens.*117-121/);
    expect(labels[1]).toMatch(/17,838 ms to 10,034 ms/);
  });

  it('names the on-device image model with its false-block rate and speed', () => {
    const n = caseStudies
      .find((c) => c.id === 'safesurf')!
      .numbers!.find((x) => x.value === '14.2%')!;
    expect(n.label).toMatch(/on-device image model/);
    expect(n.label).toMatch(/36\.6%/);
    expect(n.label).toMatch(/7\.6 ms median on arm64/);
  });

  it('never says alone or solo', () => {
    expect(JSON.stringify(caseStudies)).not.toMatch(/\b(alone|solo)\b/i);
  });

  it('every image is a webp under public/', () => {
    for (const c of caseStudies)
      for (const m of c.media ?? []) {
        expect(m.src, c.id).toMatch(/^\/images\/projects\/.+\.webp$/);
        expect(m.alt.length, c.id).toBeGreaterThan(10);
      }
  });
});
