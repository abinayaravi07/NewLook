import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { AddressInfo } from 'node:net';

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'newlook-test-'));
process.env.NEWLOOK_DATA_DIR = tempDir;
process.env.JWT_SECRET = 'test-jwt-secret';
delete process.env.GEMINI_API_KEY;
delete process.env.KV_REST_API_URL;
delete process.env.KV_REST_API_TOKEN;

const { createApp } = await import('../server');

let baseUrl = '';
let server: any;

test.before(async () => {
  const app = await createApp({ withVite: false });
  await new Promise<void>((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address() as AddressInfo;
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (server) {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
  fs.rmSync(tempDir, { recursive: true, force: true });
});

test('health endpoint reports ok and storage mode', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.status, 'ok');
  assert.equal(body.storage, 'local-json');
});

test('full user lifecycle: register, login, profile update, personas, memory, streaming simulation, follow-up, and delete', async () => {
  // 1. Register
  const regRes = await fetch(`${baseUrl}/api/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Alex Founder',
      email: 'alex@newlook.test',
      password: 'password123',
    }),
  });
  assert.equal(regRes.status, 200);
  const regBody = await regRes.json();
  assert.equal(regBody.success, true);
  assert.ok(regBody.token);
  assert.equal(regBody.user.email, 'alex@newlook.test');

  // 2. Duplicate register returns 409
  const dupRes = await fetch(`${baseUrl}/api/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'alex@newlook.test',
      password: 'password123',
    }),
  });
  assert.equal(dupRes.status, 409);

  // 3. Login
  const loginRes = await fetch(`${baseUrl}/api/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'alex@newlook.test',
      password: 'password123',
    }),
  });
  assert.equal(loginRes.status, 200);
  const loginBody = await loginRes.json();
  const token = loginBody.token;
  assert.ok(token);

  // 4. GET & PATCH /api/me
  const mePatch = await fetch(`${baseUrl}/api/me`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ name: 'Alex Updated', preferredModel: 'gemini-2.5-pro' }),
  });
  assert.equal(mePatch.status, 200);
  const mePatchBody = await mePatch.json();
  assert.equal(mePatchBody.user.name, 'Alex Updated');
  assert.equal(mePatchBody.user.preferredModel, 'gemini-2.5-pro');

  // 5. Custom Persona CRUD
  const personaRes = await fetch(`${baseUrl}/api/personas`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      persona: {
        id: 'custom-vc',
        name: 'Venture Partner',
        role: 'VC Agent',
        focus: 'Focus: Moat & TAM',
        description: 'Evaluates venture scale.',
        icon: 'trending_up',
        focusColor: 'primary',
        selected: true,
      },
    }),
  });
  assert.equal(personaRes.status, 200);
  const personaBody = await personaRes.json();
  assert.equal(personaBody.personas.length, 1);

  // 6. Memory Bank CRUD
  const memRes = await fetch(`${baseUrl}/api/memory`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      memory: {
        topic: 'EdTech CAC Benchmark',
        summary: 'Keep student CAC under $20 via campus ambassadors.',
        relevance: 'High',
      },
    }),
  });
  assert.equal(memRes.status, 200);
  const memBody = await memRes.json();
  assert.equal(memBody.memories.length, 1);

  // 7. Real-time streaming simulation SSE
  const streamRes = await fetch(`${baseUrl}/api/simulate-stream`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      idea: 'AI compliance copilot for regional clinics',
      audience: 'Clinic administrators',
      industry: 'HealthTech',
      goal: '$500K ARR in 12 months',
      selectedPersonas: ['Chief Financial Officer', 'Compliance Auditor'],
    }),
  });
  assert.equal(streamRes.status, 200);
  const sseText = await streamRes.text();
  assert.ok(sseText.includes('"type":"phase"'));
  assert.ok(sseText.includes('"type":"message"'));
  assert.ok(sseText.includes('"type":"complete"'));

  const completeLine = sseText
    .split('\n')
    .filter((l) => l.startsWith('data:'))
    .map((l) => JSON.parse(l.slice(5).trim()))
    .find((evt) => evt.type === 'complete');
  assert.ok(completeLine?.simulationData?.riskScore > 0);
  assert.equal(completeLine.simulationData.messages.length, 2);

  // 8. Follow-up Q&A
  const followRes = await fetch(`${baseUrl}/api/followup`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      simulation: {
        idea: 'AI compliance copilot for regional clinics',
        industry: 'HealthTech',
        audience: 'Clinic administrators',
        messages: completeLine.simulationData.messages,
      },
      question: 'How do we handle HIPAA compliance and pricing?',
      targetAgentName: 'Compliance Agent',
    }),
  });
  assert.equal(followRes.status, 200);
  const followBody = await followRes.json();
  assert.equal(followBody.success, true);
  assert.ok(followBody.message.message.length > 10);

  // 9. Persist & delete simulation
  const simId = 'SIM-TEST-999';
  const saveSimRes = await fetch(`${baseUrl}/api/simulations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      simulation: { id: simId, title: 'Clinic Copilot', riskScore: 76 },
    }),
  });
  assert.equal(saveSimRes.status, 200);
  const saveSimBody = await saveSimRes.json();
  assert.equal(saveSimBody.simulations.length, 1);

  const delSimRes = await fetch(`${baseUrl}/api/simulations?id=${simId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(delSimRes.status, 200);
  const delSimBody = await delSimRes.json();
  assert.equal(delSimBody.simulations.length, 0);
});

test('unauthenticated requests without demo flag are rejected with 401', async () => {
  const res = await fetch(`${baseUrl}/api/simulations`);
  assert.equal(res.status, 401);

  const simRes = await fetch(`${baseUrl}/api/simulate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idea: 'Test idea' }),
  });
  assert.equal(simRes.status, 401);
});
