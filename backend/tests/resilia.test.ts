import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { createApp } from '../src/app.js';
import { ServerConfig } from '../src/config/ServerConfig.js';
import { DigitalCharter } from '../src/domain/DigitalCharter.js';
import { ForensicCase } from '../src/domain/ForensicCase.js';
import { KindnessPledge } from '../src/domain/KindnessPledge.js';

async function startEphemeralServer(): Promise<{
  baseUrl: string;
  close: () => Promise<void>;
}> {
  const tempDataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'resilia-test-'));
  const config = new ServerConfig(
    {
      PORT: '4000',
      CORS_ORIGIN: 'http://localhost:5173',
      DATA_DIR: tempDataDir,
      NODE_ENV: 'test',
    },
    process.cwd()
  );

  const app = createApp(config);
  const server = http.createServer(app);

  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve());
  });

  const address = server.address();
  if (!address || typeof address === 'string') {
    throw new Error('Failed to bind ephemeral port');
  }

  return {
    baseUrl: `http://127.0.0.1:${address.port}`,
    close: async () => {
      await new Promise<void>((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      });
      await fs.rm(tempDataDir, { recursive: true, force: true });
    },
  };
}

test('Domain encapsulation prevents direct mutation and validates invariants', () => {
  const charter = DigitalCharter.create({
    ownerAlias: 'Samira',
    rules: [{ category: 'privacy', statement: 'Never share OTP codes with anyone.' }],
  });

  const dto = charter.toDTO();
  assert.ok(Object.isFrozen(dto));
  assert.match(dto.shareCode, /^RES-[A-F0-9]{6}$/);

  assert.throws(() => {
    KindnessPledge.create({
      author: 'Alex',
      message: 'This is hate speech test',
      category: 'upstander',
    });
  }, /constructive/);
});

test('ForensicCase public DTO hides clues while evaluateSelection scores accurately', () => {
  const entity = ForensicCase.rehydrate({
    id: 'test-case',
    title: 'Test Phish',
    medium: 'email',
    difficulty: 'starter',
    senderOrSource: 'bad@phish.test',
    subjectOrHeadline: 'Click now',
    timestampLabel: 'Now',
    segments: [
      { id: 's1', label: 'Sender', text: 'bad@phish.test' },
      { id: 's2', label: 'Footer', text: 'Copyright 2026' },
    ],
    clues: [{ segmentId: 's1', reason: 'Spoofed domain' }],
    takeaway: 'Check domains.',
  });

  const pub = entity.toPublicDTO() as unknown as Record<string, unknown>;
  assert.equal('clues' in pub, false);
  assert.equal(pub.clueCount, 1);

  const perfect = entity.evaluateSelection(['s1']);
  assert.equal(perfect.accuracyPercent, 100);
  assert.deepEqual(perfect.missedClues, []);
});

test('REST API endpoints serve scenarios, verify clues, persist charters & pledges, and evaluate habits', async () => {
  const server = await startEphemeralServer();
  try {
    const healthRes = await fetch(`${server.baseUrl}/api/v1/health`);
    assert.equal(healthRes.status, 200);
    const healthJson = (await healthRes.json()) as { status: string };
    assert.equal(healthJson.status, 'ok');

    const forensicsRes = await fetch(`${server.baseUrl}/api/v1/scenarios/forensics`);
    assert.equal(forensicsRes.status, 200);
    const forensicsJson = (await forensicsRes.json()) as {
      cases: Array<{ id: string; clueCount: number }>;
    };
    assert.ok(forensicsJson.cases.length >= 4);

    const verifyRes = await fetch(
      `${server.baseUrl}/api/v1/scenarios/forensics/case-bank-alert/verify`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          selectedSegmentIds: ['seg-sender', 'seg-body-1', 'seg-cta'],
        }),
      }
    );
    assert.equal(verifyRes.status, 200);
    const verifyJson = (await verifyRes.json()) as { result: { accuracyPercent: number } };
    assert.equal(verifyJson.result.accuracyPercent, 100);

    const createCharterRes = await fetch(`${server.baseUrl}/api/v1/charters`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ownerAlias: 'Jordan',
        rules: [{ category: 'devices', statement: 'Keep phones out of the bedroom overnight.' }],
      }),
    });
    assert.equal(createCharterRes.status, 201);
    const createdCharter = (await createCharterRes.json()) as {
      charter: { shareCode: string; ownerAlias: string };
    };
    assert.equal(createdCharter.charter.ownerAlias, 'Jordan');

    const lookupCharterRes = await fetch(
      `${server.baseUrl}/api/v1/charters/${createdCharter.charter.shareCode}`
    );
    assert.equal(lookupCharterRes.status, 200);

    const pledgeRes = await fetch(`${server.baseUrl}/api/v1/pledges`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        author: 'Nadia',
        category: 'upstander',
        message: 'I commit to welcoming new classmates into our online study groups.',
      }),
    });
    assert.equal(pledgeRes.status, 201);
    const createdPledge = (await pledgeRes.json()) as {
      pledge: { id: string; cheers: number };
    };
    assert.equal(createdPledge.pledge.cheers, 1);

    const cheerRes = await fetch(
      `${server.baseUrl}/api/v1/pledges/${createdPledge.pledge.id}/cheer`,
      { method: 'PATCH' }
    );
    assert.equal(cheerRes.status, 200);
    const cheeredJson = (await cheerRes.json()) as { pledge: { cheers: number } };
    assert.equal(cheeredJson.pledge.cheers, 2);

    const habitRes = await fetch(`${server.baseUrl}/api/v1/habits/evaluate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studyWorkHours: 4,
        socialHours: 1.5,
        entertainmentHours: 1,
        lateNightMinutes: 10,
        breaksPerHour: 2,
      }),
    });
    assert.equal(habitRes.status, 200);
    const habitJson = (await habitRes.json()) as {
      evaluation: { rhythmTier: string; balanceScore: number };
    };
    assert.equal(habitJson.evaluation.rhythmTier, 'Balanced Anchor');
    assert.ok(habitJson.evaluation.balanceScore >= 75);
  } finally {
    await server.close();
  }
});
