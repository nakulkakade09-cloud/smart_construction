/**
 * test-flow.js - Complete End-to-End Verification Test Suite
 * Tests all 18 test cases specified in the requirements
 */

const BASE_URL = process.env.TEST_API_URL || 'http://localhost:5000/api';

let workerToken = '';
let workerUser = null;
let contractorToken = '';
let contractorUser = null;
let hiringRequestId = '';
let rejectHiringRequestId = '';
let createdInvoiceId = '';
let createdTxnId = '';
let createdSosId = '';

let passedCount = 0;
let failedCount = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✅ PASSED: ${message}`);
    passedCount++;
  } else {
    console.error(`  ❌ FAILED: ${message}`);
    failedCount++;
    throw new Error(message);
  }
}

async function request(endpoint, method = 'GET', body = null, token = null) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const options = { method, headers };
  if (body) options.body = JSON.stringify(body);

  const res = await fetch(`${BASE_URL}${endpoint}`, options);
  const data = await res.json().catch(() => ({}));
  return { status: res.status, ok: res.ok, data };
}

async function runTests() {
  console.log('\n======================================================');
  console.log('🧪 SMART CONSTRUCTION OS - 18 END-TO-END TESTS');
  console.log('======================================================\n');

  const timestamp = Date.now();
  const workerEmail = `test.worker.${timestamp}@example.com`;
  const contractorEmail = `test.contractor.${timestamp}@example.com`;
  const password = 'Password@123';

  try {
    // -----------------------------------------------------------
    // TEST 1: Register Worker
    // -----------------------------------------------------------
    console.log('▶ [TEST 1] Register Worker');
    const regWorkerRes = await request('/auth/register', 'POST', {
      name: 'Test Worker Ramesh',
      email: workerEmail,
      password: password,
      role: 'worker',
      phone: '+91 98000 11111',
    });
    assert(regWorkerRes.status === 201 && regWorkerRes.data.success, 'Worker registered successfully');
    assert(regWorkerRes.data.token, 'Registration returned JWT token');
    assert(regWorkerRes.data.user.role === 'worker', 'User role is worker');

    // -----------------------------------------------------------
    // TEST 2: Register Contractor
    // -----------------------------------------------------------
    console.log('\n▶ [TEST 2] Register Contractor');
    const regContractorRes = await request('/auth/register', 'POST', {
      name: 'Test Contractor Sharma',
      email: contractorEmail,
      password: password,
      role: 'contractor',
      phone: '+91 98000 22222',
    });
    assert(regContractorRes.status === 201 && regContractorRes.data.success, 'Contractor registered successfully');
    assert(regContractorRes.data.token, 'Registration returned JWT token');
    assert(regContractorRes.data.user.role === 'contractor', 'User role is contractor');

    // -----------------------------------------------------------
    // TEST 3: Login Worker
    // -----------------------------------------------------------
    console.log('\n▶ [TEST 3] Login Worker');
    const loginWorkerRes = await request('/auth/login', 'POST', {
      email: workerEmail,
      password: password,
    });
    assert(loginWorkerRes.status === 200 && loginWorkerRes.data.success, 'Worker logged in successfully');
    assert(loginWorkerRes.data.token, 'Received valid JWT token for Worker');
    workerToken = loginWorkerRes.data.token;
    workerUser = loginWorkerRes.data.user;

    // -----------------------------------------------------------
    // TEST 4: Login Contractor
    // -----------------------------------------------------------
    console.log('\n▶ [TEST 4] Login Contractor');
    const loginContractorRes = await request('/auth/login', 'POST', {
      email: contractorEmail,
      password: password,
    });
    assert(loginContractorRes.status === 200 && loginContractorRes.data.success, 'Contractor logged in successfully');
    assert(loginContractorRes.data.token, 'Received valid JWT token for Contractor');
    contractorToken = loginContractorRes.data.token;
    contractorUser = loginContractorRes.data.user;

    // -----------------------------------------------------------
    // TEST 5: Contractor views Worker
    // -----------------------------------------------------------
    console.log('\n▶ [TEST 5] Contractor views Workers list');
    const getWorkersRes = await request('/workers', 'GET', null, contractorToken);
    assert(getWorkersRes.status === 200 && getWorkersRes.data.success, 'Fetched workers list');
    assert(Array.isArray(getWorkersRes.data.workers), 'Returned an array of workers');
    console.log(`     Found ${getWorkersRes.data.workers.length} registered/seeded workers.`);

    // -----------------------------------------------------------
    // TEST 6: Contractor sends Hiring Request
    // -----------------------------------------------------------
    console.log('\n▶ [TEST 6] Contractor sends Hiring Request');
    const hireReqRes = await request('/hiring', 'POST', {
      workerId: workerUser._id,
      jobTitle: 'Brick Masonry Wall Construction',
      workDescription: 'Construct external brick wall for residential project',
      workerType: 'skillMason',
      location: 'Nashik Sector 4',
      startDate: new Date().toISOString(),
      duration: 5,
      paymentType: 'daily',
      dailyRate: 850,
      fixedPrice: 0,
      urgency: 'normal',
      numWorkers: 1,
      notes: 'Tools will be provided on site',
    }, contractorToken);

    assert(hireReqRes.status === 201 && hireReqRes.data.success, 'Hiring request successfully created in backend');
    assert(hireReqRes.data.hiringRequest, 'Hiring request returned from server');
    hiringRequestId = hireReqRes.data.hiringRequest._id;
    assert(hiringRequestId, `Created hiring request with ID: ${hiringRequestId}`);

    // -----------------------------------------------------------
    // TEST 7: Check MongoDB hiring_requests collection (status = pending)
    // -----------------------------------------------------------
    console.log('\n▶ [TEST 7] Check MongoDB status = pending');
    assert(hireReqRes.data.hiringRequest.status === 'pending', 'Status is pending upon creation');
    assert(hireReqRes.data.hiringRequest.contractorId._id === contractorUser._id, 'contractorId correctly resolved from JWT');
    assert(hireReqRes.data.hiringRequest.workerId._id === workerUser._id, 'workerId correctly linked to worker');

    // -----------------------------------------------------------
    // TEST 8: Worker logs in (verify profile & auth)
    // -----------------------------------------------------------
    console.log('\n▶ [TEST 8] Worker Auth Verification (GET /auth/me)');
    const meWorkerRes = await request('/auth/me', 'GET', null, workerToken);
    assert(meWorkerRes.status === 200 && meWorkerRes.data.user.role === 'worker', 'Worker authenticated correctly');

    // -----------------------------------------------------------
    // TEST 9: Worker sees the Hiring Request
    // -----------------------------------------------------------
    console.log('\n▶ [TEST 9] Worker retrieves assigned Hiring Requests');
    const workerReqsRes = await request('/hiring/worker/my-requests', 'GET', null, workerToken);
    assert(workerReqsRes.status === 200 && workerReqsRes.data.success, 'Worker successfully fetched hiring requests');
    const foundReq = workerReqsRes.data.requests.find(r => r._id === hiringRequestId);
    assert(foundReq !== undefined, 'Worker sees the newly created request');
    assert(foundReq.status === 'pending', 'Request status is pending in worker view');
    assert(foundReq.contractorId.name === contractorUser.name, 'Contractor name visible to worker');

    // -----------------------------------------------------------
    // TEST 10: Worker accepts request
    // -----------------------------------------------------------
    console.log('\n▶ [TEST 10] Worker accepts request');
    const acceptRes = await request(`/hiring/${hiringRequestId}/accept`, 'PATCH', null, workerToken);
    assert(acceptRes.status === 200 && acceptRes.data.success, 'Worker successfully accepted request');

    // -----------------------------------------------------------
    // TEST 11: Check MongoDB status = accepted
    // -----------------------------------------------------------
    console.log('\n▶ [TEST 11] Check MongoDB status = accepted');
    assert(acceptRes.data.hiringRequest.status === 'accepted', 'Updated hiring request status is accepted');

    // -----------------------------------------------------------
    // TEST 12: Contractor sees accepted status
    // -----------------------------------------------------------
    console.log('\n▶ [TEST 12] Contractor sees accepted status');
    const contractorReqsRes = await request('/hiring/contractor/my-requests', 'GET', null, contractorToken);
    assert(contractorReqsRes.status === 200 && contractorReqsRes.data.success, 'Contractor fetched my-requests');
    const updatedContractorReq = contractorReqsRes.data.requests.find(r => r._id === hiringRequestId);
    assert(updatedContractorReq !== undefined, 'Contractor sees the request in list');
    assert(updatedContractorReq.status === 'accepted', 'Status is accepted in Contractor view');

    // -----------------------------------------------------------
    // TEST 13: Test Reject flow
    // -----------------------------------------------------------
    console.log('\n▶ [TEST 13] Test Reject flow');
    // Create second hiring request
    const secondReqRes = await request('/hiring', 'POST', {
      workerId: workerUser._id,
      jobTitle: 'Plumbing Repair',
      workerType: 'skillPlumber',
      location: 'Pune Camp',
      paymentType: 'fixed',
      fixedPrice: 600,
    }, contractorToken);
    assert(secondReqRes.status === 201, 'Second request created for reject test');
    rejectHiringRequestId = secondReqRes.data.hiringRequest._id;

    // Worker rejects it
    const rejectRes = await request(`/hiring/${rejectHiringRequestId}/reject`, 'PATCH', null, workerToken);
    assert(rejectRes.status === 200 && rejectRes.data.success, 'Worker rejected request');
    assert(rejectRes.data.hiringRequest.status === 'rejected', 'Hiring request status changed to rejected');

    // -----------------------------------------------------------
    // TEST 14: Test unauthorized access
    // -----------------------------------------------------------
    console.log('\n▶ [TEST 14] Test unauthorized access (Worker calling Contractor-only endpoint)');
    const unauthRes = await request('/hiring', 'POST', {
      workerId: workerUser._id,
    }, workerToken); // Worker is not authorized to create hiring requests
    assert(unauthRes.status === 403, 'Blocked with HTTP 403 Forbidden as expected');

    // -----------------------------------------------------------
    // TEST 15: Test invalid/non-existing hiring request
    // -----------------------------------------------------------
    console.log('\n▶ [TEST 15] Test invalid / non-existing hiring request');
    const invalidIdRes = await request('/hiring/650000000000000000000000/accept', 'PATCH', null, workerToken);
    assert(invalidIdRes.status === 404, 'Returned HTTP 404 Not Found as expected');

    // -----------------------------------------------------------
    // TEST 16: Test invoice creation
    // -----------------------------------------------------------
    console.log('\n▶ [TEST 16] Test Invoice creation and listing');
    const invoiceRes = await request('/invoices', 'POST', {
      supplier: 'UltraTech Cement Dealer',
      material: 'Grade 53 Cement - 50 bags',
      amount: 19500,
      gstNumber: '27AAAAA0000A1Z5',
      mode: 'manual',
    }, contractorToken);
    assert(invoiceRes.status === 201 && invoiceRes.data.success, 'Invoice created in MongoDB');
    createdInvoiceId = invoiceRes.data.invoice._id;
    assert(createdInvoiceId, `Created Invoice with ID: ${createdInvoiceId}`);

    const getInvoicesRes = await request('/invoices', 'GET', null, contractorToken);
    assert(getInvoicesRes.status === 200 && getInvoicesRes.data.invoices.length > 0, 'Invoices fetched from MongoDB');

    // -----------------------------------------------------------
    // TEST 17: Test transaction creation
    // -----------------------------------------------------------
    console.log('\n▶ [TEST 17] Test Transaction & Cash Flow creation and stats');
    const txnRes = await request('/transactions', 'POST', {
      type: 'expense',
      amount: 4500,
      category: 'catMaterial',
      date: new Date().toISOString().split('T')[0],
      notes: 'Purchased sand and bricks',
    }, contractorToken);
    assert(txnRes.status === 201 && txnRes.data.success, 'Transaction recorded in MongoDB');
    createdTxnId = txnRes.data.transaction._id;

    const statsRes = await request('/transactions/stats', 'GET', null, contractorToken);
    assert(statsRes.status === 200 && statsRes.data.success, 'Fetched transaction cash flow stats');
    assert(statsRes.data.stats.totalExpense >= 4500, 'Stats accurately reflect recorded transactions');

    // -----------------------------------------------------------
    // TEST 18: Test SOS creation
    // -----------------------------------------------------------
    console.log('\n▶ [TEST 18] Test SOS alert creation and retrieval');
    const sosRes = await request('/sos', 'POST', {
      latitude: '19.9975',
      longitude: '73.7898',
      message: 'Scaffolding instability - Urgent assistance required at Site B',
    }, workerToken);
    assert(sosRes.status === 201 && sosRes.data.success, 'SOS alert saved to MongoDB');
    createdSosId = sosRes.data.sos._id;

    const getSosRes = await request('/sos', 'GET', null, workerToken);
    assert(getSosRes.status === 200 && getSosRes.data.alerts.length > 0, 'SOS alerts retrieved successfully');

    // -----------------------------------------------------------
    // SUMMARY
    // -----------------------------------------------------------
    console.log('\n======================================================');
    console.log(`🎉 ALL TESTS COMPLETED!`);
    console.log(`   Passed: ${passedCount}`);
    console.log(`   Failed: ${failedCount}`);
    console.log('======================================================\n');
    process.exit(0);

  } catch (error) {
    console.error('\n❌ TEST RUN ABORTED DUE TO FAILURE:', error.message);
    console.log(`   Passed: ${passedCount}`);
    console.log(`   Failed: ${failedCount}`);
    process.exit(1);
  }
}

runTests();
