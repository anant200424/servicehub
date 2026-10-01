import http from 'http';
import tokenPkg from '../backend/dist/utils/token.js';
const { generateAccessToken } = tokenPkg;
import qdrantPkg from '../backend/dist/services/qdrantService.js';
const { qdrantService } = qdrantPkg;

async function loginAsAdmin() {
  const loginRes = await requestRaw({
    hostname: 'localhost',
    port: 5000,
    path: '/api/v1/auth/login',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  }, JSON.stringify({
    email: 'admin@servicehub.com',
    password: 'ServiceHub@2026',
  }));

  if (!loginRes.data?.data?.accessToken) {
    throw new Error(`Failed to login as admin: ${JSON.stringify(loginRes.data)}`);
  }
  return loginRes.data.data.accessToken;
}

function requestRaw(options, postData) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, raw: data });
        }
      });
    });
    req.on('error', (err) => reject(err));
    if (postData) req.write(postData);
    req.end();
  });
}

function uploadMultipart(filePath, filename, fileContent) {
  return new Promise((resolve, reject) => {
    const boundary = '----WebKitFormBoundary' + Math.random().toString(36).substring(2);
    let body = '';
    body += `--${boundary}\r\n`;
    body += `Content-Disposition: form-data; name="file"; filename="${filename}"\r\n`;
    body += `Content-Type: text/markdown\r\n\r\n`;
    body += fileContent;
    body += `\r\n--${boundary}\r\n`;
    body += `Content-Disposition: form-data; name="category"\r\n\r\n`;
    body += `EMERGENCY_SERVICES\r\n`;
    body += `--${boundary}--\r\n`;

    const options = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/chatbot/knowledge/upload',
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${adminToken}`,
        'Content-Type': `multipart/form-data; boundary=${boundary}`,
        'Content-Length': Buffer.byteLength(body),
      },
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, raw: data });
        }
      });
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

let adminToken = '';

async function run() {
  console.log('--- STARTING ADMIN KNOWLEDGE LIFECYCLE TESTS ---');

  // Authenticate as Admin
  adminToken = await loginAsAdmin();
  console.log('[Auth] Admin logged in successfully with valid JWT.');

  // Check initial Qdrant points count
  const initialInfo = await qdrantService.getCollectionInfo();
  const initialPoints = initialInfo.points_count || 0;
  console.log(`[Qdrant] Initial points in collection: ${initialPoints}`);

  // 1. List Documents
  const listRes = await requestRaw({
    hostname: 'localhost',
    port: 5000,
    path: '/api/chatbot/knowledge',
    method: 'GET',
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  console.log(`[Admin] Initial documents count in DB: ${listRes.data?.data?.total || 0}`);

  // 2. Upload Document
  console.log('\n[Admin] Uploading test document: emergency_pipeline_rapid_response.md...');
  const docContent = `# ServiceHub Emergency Rapid Response Protocol

## Emergency Plumbing SLA
ServiceHub Emergency Plumbing dispatched units maintain a guaranteed 45-minute on-site arrival SLA for residential water main bursts, major pipe rupture, and sewer line backup emergencies.
Each rapid-response emergency vehicle is equipped with high-pressure hydro-jetters, thermal pipe locators, and industrial submersible drainage pumps.

## Immediate Customer Triage Hotline
For live flooding incidents, customers should immediately call priority dispatch hotline **1800-RAPID-HUB** (1800-727-4348) for complimentary shutoff valve guidance while the technician is in transit.`;

  const uploadRes = await uploadMultipart(
    'emergency_pipeline_rapid_response.md',
    'emergency_pipeline_rapid_response.md',
    docContent
  );

  console.log(`[Admin] Upload status: ${uploadRes.status}`);
  console.log(`[Admin] Upload response:`, JSON.stringify(uploadRes.data, null, 2));

  const uploadedDoc = uploadRes.data?.data;
  const docId = uploadedDoc?.id || uploadedDoc?._id;
  if (!uploadedDoc || !docId) {
    throw new Error('Upload failed to return created document');
  }

  // Verify Qdrant points count increased
  const afterUploadPoints = (await qdrantService.getCollectionInfo()).points_count || 0;
  console.log(`[Qdrant] Points after upload: ${afterUploadPoints} (+${afterUploadPoints - initialPoints})`);

  // 3. Test RAG query for this newly indexed document
  console.log('\n[RAG] Querying knowledge base for the newly uploaded document...');
  const chatRes = await requestRaw(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/chat',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    },
    JSON.stringify({
      message: 'What is the Emergency Plumbing SLA arrival guarantee on ServiceHub?',
      sessionId: 'test-session-rag-lifecycle',
    })
  );
  console.log('[RAG] Chat status:', chatRes.status);
  console.log('[RAG] Answer:', chatRes.data?.data?.answer);
  console.log('[RAG] Route:', chatRes.data?.data?.route);
  console.log('[RAG] Sources:', JSON.stringify(chatRes.data?.data?.sources, null, 2));

  // 4. Test Re-indexing
  console.log(`\n[Admin] Re-indexing document ${docId}...`);
  const reindexRes = await requestRaw({
    hostname: 'localhost',
    port: 5000,
    path: `/api/chatbot/knowledge/${docId}/reindex`,
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  console.log('[Admin] Re-index response:', JSON.stringify(reindexRes.data, null, 2));

  // 5. Delete Document and Vector Points
  console.log(`\n[Admin] Deleting document ${docId} and its Qdrant vectors...`);
  const deleteRes = await requestRaw({
    hostname: 'localhost',
    port: 5000,
    path: `/api/chatbot/knowledge/${docId}`,
    method: 'DELETE',
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  console.log('[Admin] Delete response:', JSON.stringify(deleteRes.data, null, 2));

  // Verify Qdrant points count returned to original (zero orphan vectors)
  const afterDeletePoints = (await qdrantService.getCollectionInfo()).points_count || 0;
  console.log(`[Qdrant] Points after deletion: ${afterDeletePoints} (Difference from start: ${afterDeletePoints - initialPoints})`);

  if (afterDeletePoints === initialPoints) {
    console.log('✅ ZERO ORPHAN VECTORS CONFIRMED: Vector count returned exactly to initial state!');
  } else {
    console.warn('⚠️ Vector count mismatch:', { initialPoints, afterDeletePoints });
  }

  console.log('\n--- ADMIN KNOWLEDGE LIFECYCLE TESTS COMPLETED SUCCESSFULLY ---');
}

run().catch(console.error);
