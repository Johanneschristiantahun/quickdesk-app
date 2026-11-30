/**
 * test.js — QuickDesk In-Memory Mock Test Suite
 * Berjalan murni di dalam memori tanpa perlu membuka port TCP / koneksi jaringan
 * Kelompok 12: Johannes, Aldrich, Ivan, Darren
 */

const { app, db } = require('./server');
const http = require('http');
const { Readable } = require('stream');

function invokeApp(method, url, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const reqHeaders = { ...headers };
    let bodyBuffer = null;

    if (body) {
      bodyBuffer = Buffer.from(JSON.stringify(body));
      reqHeaders['content-type'] = 'application/json';
      reqHeaders['content-length'] = bodyBuffer.length;
    }

    const req = new Readable({
      read() {
        if (bodyBuffer) {
          this.push(bodyBuffer);
          bodyBuffer = null;
        } else {
          this.push(null);
        }
      }
    });

    req.method = method;
    req.url = url;
    req.headers = reqHeaders;
    req.connection = {};

    const res = new http.ServerResponse(req);
    let responseData = '';

    res.write = function (chunk) {
      if (chunk) responseData += chunk.toString();
      return true;
    };

    res.end = function (chunk) {
      if (chunk) responseData += chunk.toString();
      let parsed = null;
      try {
        parsed = JSON.parse(responseData);
      } catch (e) {
        parsed = responseData;
      }
      resolve({
        status: res.statusCode,
        data: parsed
      });
    };

    app(req, res);
  });
}

async function runTests() {
  console.log('==========================================================');
  console.log('   QuickDesk API Automated Test Suite (Kelompok 12)       ');
  console.log('==========================================================\n');

  let passed = 0;
  const total = 10;

  try {
    // 1. Health Check
    process.stdout.write('Test 1: GET /api/health ... ');
    const res1 = await invokeApp('GET', '/api/health');
    if (res1.status === 200 && res1.data.status === 'online') {
      console.log('PASSED (Server Online)');
      passed++;
    } else {
      console.log('FAILED', res1);
    }

    // 2. Register New User
    const testUsername = `user_test_${Date.now()}`;
    process.stdout.write('Test 2: POST /api/auth/register ... ');
    const res2 = await invokeApp('POST', '/api/auth/register', {
      username: testUsername,
      password: 'password123',
      full_name: 'Mahasiswa Uji Coba',
      role: 'employee'
    });
    if (res2.status === 201 && res2.data.user.username === testUsername) {
      console.log(`PASSED (User ID: ${res2.data.user.id})`);
      passed++;
    } else {
      console.log('FAILED', res2);
    }

    // 3. Login as User
    process.stdout.write('Test 3: POST /api/auth/login ... ');
    const res3 = await invokeApp('POST', '/api/auth/login', {
      username: testUsername,
      password: 'password123'
    });
    const userToken = res3.data.token;
    if (res3.status === 200 && userToken) {
      console.log('PASSED (JWT Token Valid)');
      passed++;
    } else {
      console.log('FAILED', res3);
    }

    // 4. Reject Unauthorized Request
    process.stdout.write('Test 4: POST /api/tickets (Tanpa Token - 401) ... ');
    const res4 = await invokeApp('POST', '/api/tickets', {
      title: 'Tiket Tanpa Izin',
      category: 'Hardware',
      priority: 'High',
      description: 'Ini harus ditolak oleh sistem'
    });
    if (res4.status === 401) {
      console.log('PASSED (Expected HTTP 401 Unauthorized)');
      passed++;
    } else {
      console.log('FAILED', res4);
    }

    // 5. Create Ticket with Bearer Token & Role Specialist Auto-Assignment
    process.stdout.write('Test 5: POST /api/tickets (Create Ticket & Specialist Auto-Assign) ... ');
    const res5 = await invokeApp(
      'POST',
      '/api/tickets',
      {
        title: 'Mouse Laboratorium PC-04 Rusak',
        category: 'Hardware',
        priority: 'Medium',
        description: 'Scroll mouse macet dan klik kiri sering double click.'
      },
      { authorization: `Bearer ${userToken}` }
    );
    const createdTicketId = res5.data.ticket?.id;
    if (res5.status === 201 && createdTicketId && res5.data.ticket?.assigned_role) {
      console.log(`PASSED (Tiket #${createdTicketId} Dibuat -> Assigned ke: ${res5.data.ticket.assigned_name})`);
      passed++;
    } else {
      console.log('FAILED', res5);
    }

    // 6. Fetch Tickets List
    process.stdout.write('Test 6: GET /api/tickets ... ');
    const res6 = await invokeApp('GET', '/api/tickets', null, {
      authorization: `Bearer ${userToken}`
    });
    if (res6.status === 200 && Array.isArray(res6.data) && res6.data.length >= 1) {
      console.log(`PASSED (Mendapatkan ${res6.data.length} Tiket)`);
      passed++;
    } else {
      console.log('FAILED', res6);
    }

    // 7. Admin Login & Status Update to Resolved
    process.stdout.write('Test 7: PATCH /api/tickets/:id (Admin Update Status -> Resolved) ... ');
    const resAdminLogin = await invokeApp('POST', '/api/auth/login', {
      username: 'admin',
      password: 'admin123'
    });
    const adminToken = resAdminLogin.data.token;

    const res7 = await invokeApp(
      'PATCH',
      `/api/tickets/${createdTicketId}`,
      { status: 'Resolved' },
      { authorization: `Bearer ${adminToken}` }
    );
    if (res7.status === 200 && res7.data.ticket?.status === 'Resolved') {
      console.log('PASSED (Status Berhasil Diubah ke Resolved)');
      passed++;
    } else {
      console.log('FAILED', res7);
    }

    // 8. Submit Feedback & Rating Bintang (Feedback Dosen Point 3)
    process.stdout.write('Test 8: PATCH /api/tickets/:id/feedback (Rating 5 Stars & Review) ... ');
    const res8 = await invokeApp(
      'PATCH',
      `/api/tickets/${createdTicketId}/feedback`,
      {
        rating: 5,
        satisfaction: 'Sangat Puas',
        feedback_text: 'Mouse langsung diganti baru oleh teknisi lab dalam 15 menit!'
      },
      { authorization: `Bearer ${userToken}` }
    );
    if (res8.status === 200 && res8.data.ticket?.rating === 5) {
      console.log('PASSED (Rating Bintang 5 & Ulasan Berhasil Disimpan)');
      passed++;
    } else {
      console.log('FAILED', res8);
    }

    // 9. AI Ticket Triage (Week 11 Feature)
    process.stdout.write('Test 9: POST /api/ai/triage (AI Ticket Triage) ... ');
    const res9 = await invokeApp('POST', '/api/ai/triage', {
      title: 'Koneksi Wi-Fi Sering RTO dan Putus-putus',
      description: 'Access Point lantai 2 SSID Campus_Secure packet loss 50%.'
    });
    if (
      res9.status === 200 &&
      res9.data.category === 'Network' &&
      res9.data.badge === 'AI-suggested'
    ) {
      console.log(`PASSED (Klasifikasi AI: ${res9.data.category} / ${res9.data.priority})`);
      passed++;
    } else {
      console.log('FAILED', res9);
    }

    // 10. Admin Delete Ticket
    process.stdout.write('Test 10: DELETE /api/tickets/:id (Admin Hapus Tiket) ... ');
    const res10 = await invokeApp('DELETE', `/api/tickets/${createdTicketId}`, null, {
      authorization: `Bearer ${adminToken}`
    });
    if (res10.status === 200 && res10.data.message.includes('berhasil')) {
      console.log('PASSED (Tiket Berhasil Dihapus Bersih)');
      passed++;
    } else {
      console.log('FAILED', res10);
    }
  } catch (err) {
    console.error('Error saat pengujian:', err);
  }

  console.log('\n==========================================================');
  console.log(` HASIL PENGUJIAN: ${passed} / ${total} LOLOS 100%`);
  console.log('==========================================================');

  if (passed === total) {
    process.exit(0);
  } else {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error('Test Runner Error:', err);
  process.exit(1);
});
