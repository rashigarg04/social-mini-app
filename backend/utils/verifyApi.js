/**
 * Automated API verification script for the 3W Mini Social Post Application.
 * Run against a live backend server:
 *   node utils/verifyApi.js [baseUrl]
 *
 * Default baseUrl: http://localhost:5000/api
 */

const baseUrl = (process.argv[2] || 'http://localhost:5000/api').replace(/\/+$/, '');

async function request(path, options = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, ok: res.ok, data };
}

function assert(condition, label) {
  if (!condition) {
    throw new Error(`FAILED: ${label}`);
  }
  console.log(`PASS: ${label}`);
}

async function run() {
  console.log(`Testing API at: ${baseUrl}\n`);

  const health = await request('/health');
  assert(health.data.server === 'running', 'GET /api/health reports server running');
  if (health.data.database !== 'connected') {
    console.log(
      '\nSKIPPING DB-dependent tests because database is currently:',
      health.data.database
    );
    return;
  }

  const stamp = Date.now();
  const email = `verify_${stamp}@example.com`;
  const username = `verify_${stamp}`.slice(0, 20);
  const password = 'TestPassword123!';

  // 1. Signup
  const signup = await request('/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ username, email, password }),
  });
  assert(signup.status === 201 && Boolean(signup.data.token), 'POST /api/auth/signup creates user');
  const token = signup.data.token;
  const authHeader = { Authorization: `Bearer ${token}` };

  // 2. Duplicate signup rejected
  const dupSignup = await request('/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ username, email, password }),
  });
  assert(dupSignup.status === 409, 'Duplicate email signup rejected with 409');

  // 3. Wrong login rejected
  const badLogin = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password: 'WrongPassword!' }),
  });
  assert(badLogin.status === 401, 'Wrong credentials rejected with 401');

  // 4. Valid login
  const goodLogin = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  assert(goodLogin.status === 200 && Boolean(goodLogin.data.token), 'Valid login succeeds');

  // 5. Protected route without token
  const unauthMe = await request('/auth/me');
  assert(unauthMe.status === 401, 'GET /api/auth/me rejects missing token');

  // 6. Reject empty post
  const emptyPost = await request('/posts', {
    method: 'POST',
    headers: authHeader,
    body: JSON.stringify({ content: '   ' }),
  });
  assert(emptyPost.status === 400, 'Empty post rejected with 400');

  // 7. Create text-only post
  const created = await request('/posts', {
    method: 'POST',
    headers: authHeader,
    body: JSON.stringify({ content: `Hello from automated test ${stamp}` }),
  });
  assert(created.status === 201 && created.data.post?._id, 'Text-only post created');
  const postId = created.data.post._id;

  // 8. Like + duplicate like prevention
  const like1 = await request(`/posts/${postId}/like`, { method: 'POST', headers: authHeader });
  assert(like1.status === 200 && like1.data.likesCount === 1, 'Like increments count to 1');

  const like2 = await request(`/posts/${postId}/like`, { method: 'POST', headers: authHeader });
  assert(like2.status === 200 && like2.data.likesCount === 1, 'Duplicate like prevented');

  // 9. Unlike
  const unlike = await request(`/posts/${postId}/unlike`, { method: 'POST', headers: authHeader });
  assert(unlike.status === 200 && unlike.data.likesCount === 0, 'Unlike decrements count to 0');

  // 10. Reject empty comment
  const emptyComment = await request(`/posts/${postId}/comments`, {
    method: 'POST',
    headers: authHeader,
    body: JSON.stringify({ text: '  ' }),
  });
  assert(emptyComment.status === 400, 'Empty comment rejected with 400');

  // 11. Add comment & verify
  const comment = await request(`/posts/${postId}/comments`, {
    method: 'POST',
    headers: authHeader,
    body: JSON.stringify({ text: 'Great post!' }),
  });
  assert(
    comment.status === 201 && comment.data.commentsCount === 1,
    'Comment added and count updated'
  );

  // 12. Cleanup test post
  const del = await request(`/posts/${postId}`, { method: 'DELETE', headers: authHeader });
  assert(del.status === 200, 'Owner can delete test post');

  console.log('\nAll API checks passed!');
}

run().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
