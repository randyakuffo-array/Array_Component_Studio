const { net } = require('electron');
const { URL } = require('url');
const {
  KBA_KNOWN_ANSWERS,
  TU_OTP,
  listSandboxIdentities,
  getSandboxIdentity,
  buildUserPayload
} = require('./sandbox-identities');

const SANDBOX_BASE = 'https://sandbox.array.io';
const REQUEST_TIMEOUT_MS = 30_000;
const SMFA_POLL_MS = 1500;
const SMFA_MAX_POLLS = 40;
const MAX_CONTINUE_STEPS = 25;

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function arrayRequest({ method, url, headers = {}, body }) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const req = net.request({ method, url, redirect: 'follow' });
    Object.entries(headers).forEach(([k, v]) => {
      if (v != null && v !== '') req.setHeader(k, String(v));
    });

    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      try { req.abort(); } catch (_) {}
      reject(new Error(`Request timed out after ${REQUEST_TIMEOUT_MS}ms`));
    }, REQUEST_TIMEOUT_MS);

    const chunks = [];
    req.on('response', (res) => {
      res.on('data', chunk => chunks.push(Buffer.from(chunk)));
      res.on('end', () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        const raw = Buffer.concat(chunks).toString('utf8');
        let json = null;
        if (raw) {
          try { json = JSON.parse(raw); } catch (_) { json = null; }
        }
        resolve({
          status: res.statusCode || 0,
          raw,
          json,
          headers: res.headers || {}
        });
      });
      res.on('error', (err) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        reject(err);
      });
    });
    req.on('error', (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      reject(err);
    });

    if (body != null) {
      const payload = typeof body === 'string' ? body : JSON.stringify(body);
      req.setHeader('Content-Type', 'application/json');
      req.write(payload);
    }
    req.end();
  });
}

function normalizeAnswerText(text) {
  return String(text || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function isNoneOfAbove(text) {
  const t = normalizeAnswerText(text);
  return t.includes('none of the above') || t.includes('none of these') || t === 'none';
}

function pickKbaAnswerId(question) {
  const answers = question?.answers || [];
  const known = KBA_KNOWN_ANSWERS.map(normalizeAnswerText);
  for (const ans of answers) {
    const text = normalizeAnswerText(ans.text);
    if (known.some(k => text.includes(k) || k.includes(text))) return String(ans.id);
  }
  const none = answers.find(a => isNoneOfAbove(a.text));
  if (none) return String(none.id);
  return answers[0] ? String(answers[0].id) : null;
}

function buildAnswersMap(questions) {
  const answers = {};
  for (const q of questions || []) {
    const qid = String(q.id);
    const aid = pickKbaAnswerId(q);
    if (aid) answers[qid] = aid;
  }
  return answers;
}

function pickOtpDeliveryAnswerId(questions) {
  const q = (questions || [])[0];
  if (!q?.answers?.length) return null;
  const preferred = q.answers.find(a => {
    const t = normalizeAnswerText(a.text);
    return t.includes('text') || t.includes('sms') || t.includes('message');
  });
  return String((preferred || q.answers[0]).id);
}

function looksLikePasscodePrompt(questions) {
  const text = normalizeAnswerText((questions || [])[0]?.text);
  return text.includes('passcode') || text.includes('pin') || text.includes('code');
}

async function createUser({ appKey, identityId, providers }) {
  const body = buildUserPayload(identityId, appKey, providers);
  const res = await arrayRequest({
    method: 'POST',
    url: `${SANDBOX_BASE}/api/user/v2`,
    body
  });
  if (res.status === 201 && res.json?.userId) {
    return { ok: true, userId: res.json.userId, status: res.status, payload: body };
  }
  if (res.status === 204) {
    throw new Error('Create user returned 204 — full SSN required for this identity.');
  }
  if (res.status === 409) {
    throw new Error('Create user conflict (409) — requested userId already exists.');
  }
  throw new Error(`Create user failed (${res.status}): ${res.raw || 'no body'}`);
}

async function initiateVerification({ serverToken, appKey, userId, providers }) {
  const url = new URL(`${SANDBOX_BASE}/api/authenticate/v2`);
  url.searchParams.set('appKey', appKey);
  url.searchParams.set('userId', userId);
  providers.forEach((p, i) => url.searchParams.set(`provider${i + 1}`, p));

  const res = await arrayRequest({
    method: 'GET',
    url: url.toString(),
    headers: { 'x-array-server-token': serverToken }
  });

  if (res.status === 200 && res.json) {
    return { ok: true, status: res.status, ...res.json };
  }
  if (res.status === 204) {
    throw new Error('Initiate verification returned 204 — provider could not generate questions.');
  }
  throw new Error(`Initiate verification failed (${res.status}): ${res.raw || 'no body'}`);
}

async function continueVerification({ serverToken, body }) {
  return arrayRequest({
    method: 'POST',
    url: `${SANDBOX_BASE}/api/authenticate/v2`,
    headers: { 'x-array-server-token': serverToken },
    body
  });
}

/**
 * Fully automate create + verify for a sandbox identity.
 * Emits progress via onLog({ level, message }).
 */
async function createAndVerifyTestUser({
  appKey,
  serverToken,
  identityId,
  providers: requestedProviders,
  onLog = () => {}
}) {
  const log = (message, level = 'info') => onLog({ level, message, at: new Date().toISOString() });
  const identity = getSandboxIdentity(identityId);
  if (!identity) throw new Error(`Unknown identity: ${identityId}`);
  if (!appKey?.trim()) throw new Error('App key is required.');

  const providers = (requestedProviders?.length ? requestedProviders : identity.providers)
    .filter(p => identity.providers.includes(p));
  if (!providers.length) throw new Error('Select at least one bureau supported by this identity.');

  // POST /api/user/v2 needs appKey + PII only — no server token.
  log(`Creating user for ${identity.name} (${providers.join(', ')})…`);
  const created = await createUser({ appKey: appKey.trim(), identityId, providers });
  log(`User created · userId=${created.userId}`, 'ok');

  if (!serverToken?.trim()) throw new Error('Server token is required for verification (authenticate), not create.');

  log(`Initiating verification with providers: ${providers.join(', ')}…`);
  let step = await initiateVerification({
    serverToken: serverToken.trim(),
    appKey: appKey.trim(),
    userId: created.userId,
    providers
  });
  log(`Verification started · provider=${step.provider} · method=${step.authMethod}`, 'ok');

  let authToken = step.authToken;
  let questions = step.questions || [];
  let authMethod = String(step.authMethod || '').toLowerCase();
  let smfaPolls = 0;

  for (let i = 0; i < MAX_CONTINUE_STEPS; i++) {
    const answers = {};
    let authPin;

    if (authMethod === 'otp') {
      if (looksLikePasscodePrompt(questions)) {
        authPin = TU_OTP;
        // Some OTP continue steps still want an answers map for the passcode question.
        if (questions[0]?.id != null) {
          const qid = String(questions[0].id);
          const aid = questions[0].answers?.[0]?.id;
          answers[qid] = aid != null ? String(aid) : TU_OTP;
        }
        log('Submitting TransUnion OTP 12345…');
      } else {
        const aid = pickOtpDeliveryAnswerId(questions);
        if (!aid || !questions[0]?.id) throw new Error('OTP delivery question missing answer options.');
        answers[String(questions[0].id)] = aid;
        log(`Selecting OTP delivery: ${questions[0].answers.find(a => String(a.id) === aid)?.text || aid}`);
      }
    } else if (authMethod === 'kba') {
      Object.assign(answers, buildAnswersMap(questions));
      const count = Object.keys(answers).length;
      if (!count) throw new Error('Could not map any KBA answers.');
      log(`Answering ${count} KBA question(s)…`);
    } else if (authMethod === 'smfa') {
      // SMFA continue uses the same answers payload shape; often empty or echo first question.
      if (questions[0]?.id != null && questions[0]?.answers?.[0]?.id != null) {
        answers[String(questions[0].id)] = String(questions[0].answers[0].id);
      }
      log(smfaPolls === 0 ? 'Waiting for Equifax SMFA completion…' : `SMFA poll ${smfaPolls}…`);
    } else {
      // Fallback: try KBA-style mapping
      Object.assign(answers, buildAnswersMap(questions));
      log(`Continuing with method=${authMethod || 'unknown'}…`, 'warn');
    }

    const body = {
      appKey: appKey.trim(),
      userId: created.userId,
      authToken,
      answers
    };
    if (authPin) body.authPin = authPin;

    const res = await continueVerification({ serverToken: serverToken.trim(), body });

    if (res.status === 200 && res.json?.userToken) {
      log('Verification complete · userToken received', 'ok');
      return {
        ok: true,
        userId: created.userId,
        userToken: res.json.userToken,
        identityId,
        identityName: identity.name,
        providers
      };
    }

    if (res.status === 202) {
      smfaPolls += 1;
      if (smfaPolls > SMFA_MAX_POLLS) throw new Error('SMFA timed out waiting for completion.');
      await sleep(SMFA_POLL_MS);
      continue;
    }

    if (res.status === 206 && res.json) {
      authToken = res.json.authToken || authToken;
      questions = res.json.questions || [];
      authMethod = String(res.json.authMethod || authMethod).toLowerCase();
      log(`More questions · provider=${res.json.provider || '?'} · method=${authMethod}`);
      continue;
    }

    throw new Error(`Continue verification failed (${res.status}): ${res.raw || 'no body'}`);
  }

  throw new Error('Verification exceeded max continue steps without a userToken.');
}

function registerTestUserIpc(ipcMain) {
  ipcMain.handle('acs:test-user-identities', async () => listSandboxIdentities());
  ipcMain.handle('acs:test-user-identity', async (_e, id) => {
    const identity = getSandboxIdentity(id);
    if (!identity) return null;
    return {
      id: identity.id,
      name: identity.name,
      providers: identity.providers,
      notes: identity.notes
    };
  });
  ipcMain.handle('acs:test-user-create-verify', async (event, payload) => {
    const logs = [];
    try {
      const result = await createAndVerifyTestUser({
        ...payload,
        onLog: (entry) => {
          logs.push(entry);
          try { event.sender.send('acs:test-user-log', entry); } catch (_) {}
        }
      });
      return { ...result, logs };
    } catch (err) {
      const message = err.message || String(err);
      const entry = { level: 'err', message, at: new Date().toISOString() };
      logs.push(entry);
      try { event.sender.send('acs:test-user-log', entry); } catch (_) {}
      return { ok: false, error: message, logs };
    }
  });
}

module.exports = {
  registerTestUserIpc,
  listSandboxIdentities,
  createAndVerifyTestUser
};
