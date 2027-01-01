const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');

// Use the real context with an in-memory render and stubbed HTTP.
const source = fs.readFileSync(require.resolve('../src/context/AuthContext.tsx'), 'utf8');
const { outputText } = ts.transpileModule(source, { compilerOptions: {
  jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022,
} });
const context = {};
new Function('exports', 'require', outputText)(context, require);
function mount() {
  let auth;
  function Consumer() {
    auth = context.useAuth();
    return null;
  }
  renderToStaticMarkup(React.createElement(context.AuthProvider, null, React.createElement(Consumer)));
  return auth;
}
const token = exp => 'fixture.' + Buffer.from(JSON.stringify({ exp })).toString('base64url') + '.fixture';

test('admin calls share a renewal and use the new token', async t => {
  const auth = mount();
  auth.login({}, token(1), 'refresh');
  const next = token(Date.now() / 1000 + 300);
  const post = t.mock.method(global, 'fetch', async () => Response.json({
    accessToken: next, refreshToken: 'rotated',
  }));
  assert.deepEqual(await Promise.all([auth.getAccessToken(), auth.getAccessToken()]), [next, next]);
  assert.equal(await auth.getAccessToken(), next);
  assert.equal(post.mock.callCount(), 1);
});

test('outage permits a retry and expired credentials clear the admin session', async t => {
  const auth = mount();
  auth.login({}, token(1), 'refresh');
  const post = t.mock.method(global, 'fetch', async () => new Response(null, { status: 401 }));
  post.mock.mockImplementationOnce(async () => new Response(null, { status: 503 }));
  await assert.rejects(auth.getAccessToken(), /temporarily unavailable/);
  assert.equal(await auth.getAccessToken(), null);
  assert.equal(await auth.getAccessToken(), null);
  assert.equal(post.mock.callCount(), 2);
});

test('logout wins over a late refresh', async t => {
  const auth = mount();
  auth.login({}, token(1), 'refresh');
  t.mock.method(global, 'fetch', async () => Response.json({
    accessToken: token(Date.now() / 1000 + 300), refreshToken: 'rotated',
  }));
  const pending = auth.getAccessToken();
  auth.logout();
  assert.equal(await pending, null);
  assert.equal(await auth.getAccessToken(), null);
});
