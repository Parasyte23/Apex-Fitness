import { showToast , escapeHTML } from "../core/utilis.js";
// import { revenueAnalyticsData } from "../core/state.js";

/* ADMIN PORTAL LOGIC */
export function switchAdminTab(tabName, btn) {
  const buttons = document.querySelectorAll('.admin-tab-btn');
  buttons.forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');

  const contents = document.querySelectorAll('.admin-tab-content');
  contents.forEach(c => c.classList.remove('active'));

  const target = document.getElementById(`admin-tab-${tabName}`);
  if (target) target.classList.add('active');
}

export async function renderAdminMembersTable(filterText = '') {
  const tbody = document.getElementById('admin-members-tbody');
  if(!tbody) return;

  // Grab the secure token!
  const token = localStorage.getItem('apex_token');
  const authHeaders = { 'Authorization': `Bearer ${token}` };

  try {
    // 1. Attach headers to the fetch requests
    const response = await fetch('https://apex-fitness-6g0g.onrender.com/api/auth/members', { headers: authHeaders });
    let members = await response.json();
    
    const financeResponse = await fetch('https://apex-fitness-6g0g.onrender.com/api/auth/analytics/revenue', { headers: authHeaders });
    const finances = await financeResponse.json();

    document.getElementById('admin-rev-mrr').innerText = `₹${finances.activeMRR.toLocaleString('en-IN')}`;
    document.getElementById('admin-rev-setup').innerText = `₹${finances.setupFeesCollected.toLocaleString('en-IN')}`;
    document.getElementById('admin-rev-total').innerText = `₹${finances.totalRevenue.toLocaleString('en-IN')}`;

    if(filterText) {
      members = members.filter(m => {
        return m.name.toLowerCase().includes(filterText.toLowerCase()) ||
               m._id.toLowerCase().includes(filterText.toLowerCase()) ||
               m.planTier.toLowerCase().includes(filterText.toLowerCase());
      });
    }

    let activeCnt = 0;
    let overdueCnt = 0;

    // 2. Generate the raw HTML string
    const rawHtml = members.map(m => {
      const today = new Date();
      const expiry = new Date(m.subscriptionExpiryDate);
      const createdAt = new Date(m.createdAt);
      const daysRemaining = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));
      const tenure = Math.ceil((expiry - createdAt) / (1000 * 60 * 60 * 24)); 

      const isPaid = daysRemaining > 0;
      if(isPaid) activeCnt++; else overdueCnt++;

      let countdownBadgeHtml = '';
      if(daysRemaining > 5) {
        countdownBadgeHtml = `<span class="countdown-badge cnt-ok"><i class="fa-solid fa-clock"></i> ${daysRemaining} Days Left</span>`;
      } else if(daysRemaining >= 0) {
        countdownBadgeHtml = `<span class="countdown-badge cnt-warn"><i class="fa-solid fa-hourglass-half"></i> ${daysRemaining} Days Left (Grace)</span>`;
      } else {
        countdownBadgeHtml = `<span class="countdown-badge cnt-exp"><i class="fa-solid fa-circle-exclamation"></i> EXPIRED (${Math.abs(daysRemaining)} Days Ago)</span>`;
      }

      const isBlocked = !m.barcodeActive || (!isPaid);
      const barcodePill = isBlocked
        ? `<span class="pill-badge pill-red"><i class="fa-solid fa-ban"></i> BLOCKED</span>`
        : `<span class="pill-badge pill-green"><i class="fa-solid fa-qrcode"></i> ACTIVE</span>`;

        // Notice we still use escapeHTML here as a great first layer of defense
        return `
          <div class="table-responsive-container" style="overflow-x: auto; width: 100%;"> 
            <table class="admin-table" style="width : 100%; border-collapse: collapse; white-space: nowrap;">
              <tr>
                <td style="padding : 16px 20px; text-align: left;">
                  <div style="display: flex; align-items: center; gap: 12px;">
                    <div class="member-avatar-box" style="width: 42px; height: 42px; font-size: 1.4rem;">
                      <i class="fa-solid fa-user-ninja"></i>
                    </div>
                    <div class="user-basic-info">
                      <strong>${escapeHTML(m.name)}</strong>
                      <div style="font-size: 10px; color: var(--text-muted);">${escapeHTML(m._id)} | ${escapeHTML(m.email)}</div>
                    </div>
                  </div>
                </td>
                <td style="padding : 16px 20px; text-align: left;">
                  <strong>${escapeHTML(m.planTier)}</strong>
                  <div style="font-size: 10px; color: var(--accent-cyan);">Dues: ₹0.00</div>
                </td>
                <td style="padding : 16px 20px; text-align: left;">
                  ${countdownBadgeHtml}
                  <div style="font-size: 10px; color: var(--text-muted); margin-top: 4px;">Tenure: ${tenure} Days</div>
                </td>
                <td style="padding : 16px 20px; text-align: left;">
                  <div class="exercise-log-tag">
                    <i class="fa-solid fa-dumbbell" style="color: var(--accent-orange);"></i> ${escapeHTML(m.todayWorkout || 'General Fitness')}
                  </div>
                </td>
                <td style="padding : 16px 20px; text-align: left;">${barcodePill}</td>
                <td style="padding : 16px 20px; text-align: left;">
                  <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                    <button class="btn btn-primary btn-sm recharge-btn" data-id="${escapeHTML(m._id)}"><i class="fa-solid fa-bolt"></i> +30 Days</button>
                    <button class="btn btn-primary btn-sm delete-btn" style="background: var(--danger); color: white; border-radius: 4px;" data-id="${escapeHTML(m._id)}">
                      <i class="fa-solid fa-trash"></i>
                    </button>
                  </div>
                </td>
              </tr>
            </table>
          </div>
        `;
      }).join('');

    // 3. Purify the final HTML block and inject it!
    tbody.innerHTML = DOMPurify.sanitize(rawHtml);

    document.getElementById('admin-members-tbody').addEventListener('click' , (e) => {
      // If they clicked a recharge button
      const rechargeBtn = e.target.closest('.recharge-btn');
      if(rechargeBtn) {
        const memberId = rechargeBtn.getAttribute('data-id');
        adminManualRecharge(memberId , 30);
      }

      // If they clicked a delete button
      const deleteBtn = e.target.closest('.delete-btn');
      if(deleteBtn) {
        const memberId = deleteBtn.getAttribute('data-id');
        deleteMemberAccount(memberId);
      }

    });

    const cntAct = document.getElementById('admin-cnt-active');
    const cntOver = document.getElementById('admin-cnt-overdue');
    if (cntAct) cntAct.innerText = activeCnt;
    if (cntOver) cntOver.innerText = overdueCnt;

  } catch(error) {
    console.error("Failed To load Admin data : " , error);
    showToast("Error Loading Member Database From Server." , "danger");
  }
}

export function setRevenueTimeframe(timeframeKey, btn) {
  const buttons = document.querySelectorAll('.tf-btn');
  buttons.forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');

  const customBox = document.getElementById('custom-date-filter-box');
  if (timeframeKey === 'custom') {
    customBox.style.display = 'block';
    applyCustomDateRevenue();
    return;
  } else {
    customBox.style.display = 'none';
  }

  const data = revenueAnalyticsData[timeframeKey];
  if (!data) return;

  document.getElementById('rev-total-collected').innerText = `₹${data.total.toLocaleString('en-IN')}`;
  document.getElementById('rev-active-subs').innerText = `₹${data.activeSubs.toLocaleString('en-IN')}`;
  document.getElementById('rev-setup-fees').innerText = `₹${data.setupFees.toLocaleString('en-IN')}`;
  document.getElementById('rev-pending-dues').innerText = `₹${data.pending.toLocaleString('en-IN')}`;
  document.getElementById('rev-period-title').innerText = data.title;

  const tbody = document.getElementById('revenue-breakdown-tbody');
  tbody.innerHTML = data.rows.map(r => `
    <tr>
      <td><strong>${escapeHTML(r.period)}</strong></td>
      <td><span class="badge-paid">${r.subsCount} Members</span></td>
      <td>₹${r.subsTotal.toLocaleString('en-IN')}</td>
      <td>₹${r.setupTotal.toLocaleString('en-IN')}</td>
      <td>₹${r.lateFeesTotal.toLocaleString('en-IN')}</td>
      <td style="color: var(--accent-orange); font-weight: 800; font-size: 1rem;">₹${r.total.toLocaleString('en-IN')}</td>
    </tr>
  `).join('');
}

export function openAdminDashboard() {
  // 1. Fetch the real users from MongoDB and draw the table
  renderAdminMembersTable();

  // 2. Hide the main gym portal UI
  document.getElementById('main-ui-container').style.display = 'none';

  // 3. Show the Admin Panel UI
  document.getElementById('admin-panel-section').style.display = 'block';

  // Hide the AI Bot so it doesn't block the table
  document.querySelector('.floating-ai-btn').style.display ='none';

  closeModal('adminAuthModal');
}

export function closeAdminDashboard() {
  // 1. Hide the Admin Panel
  document.getElementById('admin-panel-section').style.display = 'none';
  // 2. Show the Main UI again
  document.getElementById('main-ui-container').style.display = 'block';

  // Bring the AI Bot Back For Public Portal
  document.querySelector('.floating-ai-btn').style.display = 'block'; 
}

export async function deleteMemberAccount(memberId) {
  // 1. Confirm with the admin before doing something permanent!
  const isConfirmed = confirm("Are you sure you want to permanently delete this member? This action cannot be undone.");

  if(!isConfirmed) return;

  try {
    const token = localStorage.getItem('apex_token');
    // 2. Send the DELETE request to our new Express route
    const response = await fetch(`https://apex-fitness-6g0g.onrender.com/api/auth/members/${memberId}` , {
      method : "DELETE",
      headers : { 'Authorization' : `Bearer ${token}` }
    });

    if(response.ok) {
      showToast("Member Permanently Deleted." , "Success");

        // 3. Refresh the admin table so the deleted user instantly disappears
        renderAdminMembersTable();
    } else {
      const data = await response.json();
      showToast(data.message || "Failed To Delete Member." , "danger");
    }

  } catch(error) {
    console.error("Delete Error : " , error);
    showToast("Network Error While Trying To Delete Member." , 'Danger'); 
  }
}

// Add this near the bottom of js/pages/admin.js
export async function adminManualRecharge(memberId , daysToAdd) {
  // 1. Confirm the cash transaction
  const isConfirmed = confirm(`Confirm manual cash payment? This will add ${daysToAdd} days to the member's account.`);
  
  if(!isConfirmed) {
    return;
  }

  try {
    const token = localStorage.getItem('apex_token');
    // 2. Send the PUT request with the number of days to add
    const response = await fetch(`https://apex-fitness-6g0g.onrender.com/api/auth/members/${memberId}/recharge` , {
      method : 'PUT',
      headers : {
        'Content-Type' : 'application/json',
        'Authorization' : `Bearer ${token}`
      } , 
      body : JSON.stringify({ days : daysToAdd })
    });

    if(response.ok) {
      showToast(`Cash Payment Logged. Added ${daysToAdd} Days!` , 'Success');

      // 3. Refresh the table to instantly show the new expiry date and unblocked status  
      renderAdminMembersTable();
    } else {
      const data = await response.json();
      showToast(data.message || "Failed To Process Recharge." , 'danger');
    }

  } catch(error) {
    console.error('Recharge Error : ' , error);
    showToast("Network Error While Trying To Process The Payment." , 'danger');
  }

}

window.openAdminDashboard = openAdminDashboard;
window.closeAdminDashboard = closeAdminDashboard;
window.deleteMemberAccount = deleteMemberAccount;
window.adminManualRecharge = adminManualRecharge;