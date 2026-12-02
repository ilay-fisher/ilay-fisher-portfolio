import { describe, expect, it } from 'vitest';
import { profile } from './profile';
import { projects } from './projects';

const isHttps = (u: string) => u.startsWith('https://') && URL.canParse(u);

describe('profile', () => {
  it('has the identity fields from CONTENT.md', () => {
    expect(profile.name).toBe('Ilay Fisher');
    expect(profile.thesis).toBe(
      "Hi, I'm Ilay. I study computer science and build Android apps, backends and AI agents.",
    );
    expect(profile.thesis.split(/\s+/).length).toBeLessThanOrEqual(15);
    expect(profile.email).toBe('ilay3002@gmail.com');
    expect(profile.location).toBe('Sde Yaakov, Israel');
    expect(profile.photo).toBe('/images/ilay.jpg');
  });

  it('has https links and only the approved phone', () => {
    expect(isHttps(profile.links.linkedin)).toBe(true);
    expect(isHttps(profile.links.github)).toBe(true);
    expect(isHttps(profile.links.safesurf)).toBe(true);
    expect(profile.phone).toBe('058-779-3124');
    expect(profile.phoneHref).toBe('tel:+972587793124');
    expect(profile.whatsapp).toBe('https://wa.me/972587793124');
    // only the owner-approved number, and only in the phone field
    const { phone: _p, phoneHref: _h, whatsapp: _w, ...rest } = profile;
    void [_p, _h, _w];
    expect(JSON.stringify(rest)).not.toMatch(/\+?\d[\d\s-]{8,}\d/);
  });

  it('aims the role and availability at student and junior roles, from the CVs', () => {
    expect(profile.role).toBe(
      "B.Sc. at Ruppin Academic Center, graduating July 2027. For the past year I've built and run SafeSurf and SafeGuard: Kotlin Android apps with a Firebase backend.",
    );
    expect(profile.about.lead).toContain('50+ active users');
    expect(profile.availability).toBe(
      'Open to a student role or a full-time junior role in Backend, Android or Systems.',
    );
    expect(profile.availability).toContain('full-time junior role');
    expect(profile.availability).toContain('Backend, Android or Systems');
  });

  it('has the CV numbers in the experience and skills', () => {
    const text = JSON.stringify(profile);
    for (const n of ['50+', '60+', '77.7k', '7.6 ms', '22+', '36.6%', '14.2%', 'since May 2026'])
      expect(text, n).toContain(n);
    expect(profile.about.stack).toEqual(expect.arrayContaining(['Linux', 'SQL', 'GitHub Actions']));
  });

  it('never says alone or solo: another contributor worked on SafeGuard', () => {
    expect(JSON.stringify([profile, projects])).not.toMatch(/\b(alone|solo)\b|Solo-built/i);
    expect(JSON.stringify(profile)).toContain('another contributor');
  });

  it('adds the AI skills without duplicating any entry (owner brief 2026-11-19)', () => {
    const stack = profile.about.stack;
    expect(stack).toEqual(
      expect.arrayContaining([
        'Claude API',
        'AI agents',
        'Multi-agent orchestration',
        'Prompt engineering',
        'PyTorch',
        'TFLite',
        'ONNX',
      ]),
    );
    expect(new Set(stack.map((s) => s.toLowerCase())).size).toBe(stack.length);
  });

  it('lists experience and education with required fields', () => {
    expect(profile.experience.map((e) => e.id)).toEqual([
      'safesurf',
      'magshimim',
      'aharaytech',
      'rafael',
      'service',
    ]);
    for (const e of profile.experience) {
      expect(e.role && e.org && e.period).toBeTruthy();
      if (e.id === 'rafael') {
        // confidential: title, org and dates only
        expect([e.kind, e.summary, e.highlights]).toEqual(['', '', []]);
      } else {
        expect(e.summary.length > 0 && e.highlights.length > 0).toBe(true);
      }
    }
    expect(profile.education.school).toBe('Ruppin Academic Center');
    expect(profile.education.average).toBe(85);
    expect(profile.education.period).toBe('2024 to July 2027 (expected)');
    expect(profile.education.courses).toEqual(
      expect.arrayContaining(['Operating Systems (Linux)', 'Computer Networks (TCP/IP, servers)']),
    );
  });

  it('lists the six writing topics', () => {
    expect(profile.writing.topics).toHaveLength(6);
    expect(isHttps(profile.writing.url)).toBe(true);
  });
});

describe('projects', () => {
  it('has exactly the three projects in order', () => {
    expect(projects.map((p) => p.id)).toEqual(['safesurf', 'xray', 'drone']);
  });

  it('describes the drone backend as microservices run with Docker Compose', () => {
    const drone = projects.find((p) => p.id === 'drone')!;
    expect(drone.stack).toEqual([
      'C++17',
      'Emscripten',
      'WebAssembly',
      'React',
      'TypeScript',
      'Canvas',
      'Fastify',
      'Microservices',
      'PostgreSQL',
      'Docker Compose',
    ]);
    expect(drone.points[2]).toBe(
      'React, TypeScript and Canvas render at 60 FPS. Behind an API gateway, two Fastify microservices (scenarios and telemetry) each own a PostgreSQL database.',
    );
  });

  it('has required fields and https links on every project', () => {
    for (const p of projects) {
      expect(p.title).toBeTruthy();
      expect(p.caseNo).toMatch(/^[A-Z]+-\d+$/);
      expect(p.status).toBeTruthy();
      expect(p.challenge).toBeTruthy();
      expect(p.summary.length).toBeGreaterThan(20);
      expect(p.stack.length).toBeGreaterThan(3);
      expect(p.links.length).toBeGreaterThan(0);
      expect(p.points.length).toBeGreaterThan(1);
      for (const l of p.links) {
        expect(l.label).toBeTruthy();
        expect(isHttps(l.href)).toBe(true);
      }
    }
  });

  it('numbers the cases in page order', () => {
    expect(projects.map((p) => p.caseNo)).toEqual(['CASE-01', 'CASE-02', 'CASE-03']);
  });

  it('shows the on-device image model numbers in the SafeSurf summary block', () => {
    const text = JSON.stringify(projects.find((p) => p.id === 'safesurf')!.numbers);
    expect(text).toContain('14.2%');
    expect(text).toContain('36.6%');
    expect(text).toContain('7.6 ms');
  });

  it('never shows prices for SafeSurf', () => {
    expect(JSON.stringify(projects)).not.toMatch(/[$₪€]\s?\d/);
  });

  it('keeps the benchmark numbers from CONTENT.md', () => {
    const xray = projects.find((p) => p.id === 'xray');
    const text = JSON.stringify(xray);
    expect(text).toContain('2,460');
    expect(text).toContain('43.7%');
  });
});
