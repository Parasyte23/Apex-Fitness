import { showToast, escapeHTML, playGateSound } from '../core/utilis.js';
import { currentIdCardMember } from '../core/state.js';

export function flipGymIdCard() {
  const flipper = document.getElementById('gym-id-card-flipper');
  if (flipper) {
    flipper.classList.toggle('flipped');
    showToast(flipper.classList.contains('flipped') ? '🔄 Flipped to ID Card Inner Back Side' : '🔄 Flipped to ID Card Front Barcode', 'info');
  }
}

export function renderIdCardState(member) {
  const frontElement = document.getElementById('gym-id-card-front');
  const laserLine = document.getElementById('laser-line');
  const expiredOverlay = document.getElementById('barcode-expired-overlay');
  const statusBadge = document.getElementById('card-display-status-badge');
  const dataStream = document.getElementById('barcode-data-stream');

  // Safe fallbacks to prevent "undefined" on the card
  const barcodeValue = member.memberId || member.id || 'APEX-DEMO';
  const displayName = member.name || 'Guest Member';
  const displayPlan = member.plan || member.planTier || 'Basic Pass';
  const daysLeft = member.daysRemaining ?? 0;
  const dueText = member.dueDate || `${daysLeft} Days`;

  document.getElementById('card-display-name').innerText = displayName;
  document.getElementById('card-display-id').innerText = barcodeValue;
  document.getElementById('card-display-tier').innerText = displayPlan;
  document.getElementById('card-display-exp').innerText = `Tenure: ${daysLeft} Days Active (${dueText})`;
  document.getElementById('barcode-number-text').innerText = `*${barcodeValue}*`;

  if (window.JsBarcode && document.getElementById('member-barcode')) {
    JsBarcode('#member-barcode', barcodeValue, {
      format: 'CODE128',
      lineColor: '#000000',
      background: '#FFFFFF',
      width: 2,
      height: 50,
      displayValue: false,
      margin: 0
    });
  }
  // ... rest of renderIdCardState()

  const isPaid = (member.status === 'PAID' || member.amountDue === 0);
  const hasRecharge = member.daysRemaining > 0;
  const isBarcodeActive = isPaid && hasRecharge && !member.barcodeOverride;

  if (frontElement) {
    if (isBarcodeActive) {
      frontElement.classList.remove('expired-card');
      if (laserLine) laserLine.style.display = 'block';
      if (expiredOverlay) expiredOverlay.style.display = 'none';
      if (statusBadge) {
        statusBadge.className = 'id-status-badge badge-valid';
        statusBadge.innerHTML = `<i class="fa-solid fa-circle-dot"></i> RECHARGE ACTIVE (${member.daysRemaining} Days)`;
      }
    } else {
      frontElement.classList.add('expired-card');
      if (laserLine) laserLine.style.display = 'none';
      if (expiredOverlay) expiredOverlay.style.display = 'flex';
      if (statusBadge) {
        statusBadge.className = 'id-status-badge badge-invalid';
        statusBadge.innerHTML = `<i class="fa-solid fa-ban"></i> BARCODE DEACTIVATED`;
      }
    }
  }

  if (dataStream) {
    dataStream.innerHTML = `
      <strong>ID:</strong> ${escapeHTML(member.id)} &nbsp;|&nbsp; 
      <strong>NAME:</strong> ${escapeHTML(member.name)} &nbsp;|&nbsp; 
      <strong>PLAN:</strong> ${escapeHTML(member.plan)} &nbsp;|&nbsp; 
      <strong>RECHARGE BALANCE:</strong> ${member.daysRemaining} Days Active &nbsp;|&nbsp; 
      <strong>GATE ACCESS:</strong> ${isBarcodeActive ? '<span style="color:var(--success);">GRANTED (24/7 TURNSTILE)</span>' : '<span style="color:var(--danger);">REVOKED (RECHARGE EXPIRED / BLOCKED)</span>'} &nbsp;|&nbsp; 
      <strong>STATUS:</strong> ${escapeHTML(member.status)}
    `;
  }
}

export function simulateGateTurnstileScan() {
  const output = document.getElementById('gate-scan-output');
  output.style.display = 'block';

  const isPaid = (currentIdCardMember.status === 'PAID' || currentIdCardMember.amountDue === 0);
  const hasRecharge = currentIdCardMember.daysRemaining > 0;
  const isBarcodeActive = isPaid && hasRecharge && !currentIdCardMember.barcodeOverride;

  if (isBarcodeActive) {
    playGateSound('success');
    output.style.color = 'var(--success)';
    output.innerHTML = `
      <div style="background: rgba(16,185,129,0.15); border: 1px solid rgba(16,185,129,0.3); padding: 14px; border-radius: var(--radius-sm);">
        <i class="fa-solid fa-unlock" style="font-size: 1.4rem;"></i> <strong>TURNSTILE GATE UNLOCKED: ENTRY GRANTED</strong><br>
        Welcome ${escapeHTML(currentIdCardMember.name)}! Plan: ${escapeHTML(currentIdCardMember.plan)}.
        <br><span style="font-size: 0.82rem; color: var(--text-main);">Recharge Pass Verified Active (${currentIdCardMember.daysRemaining} Days Remaining). Enjoy your workout!</span>
      </div>
    `;
    showToast(`🟢 TURNSTILE UNLOCKED: Access granted for ${currentIdCardMember.name}`, 'success');
  } else {
    output.style.color = 'var(--danger)';
    output.innerHTML = `
      <div style="background: rgba(239,68,68,0.15); border: 1px solid rgba(239,68,68,0.3); padding: 14px; border-radius: var(--radius-sm);">
        <i class="fa-solid fa-lock" style="font-size: 1.4rem;"></i> <strong>TURNSTILE GATE LOCKED - ACCESS DENIED</strong><br>
        Barcode deactivated for ${escapeHTML(currentIdCardMember.name)} (Plan: ${escapeHTML(currentIdCardMember.plan)}).
        <br>Recharge balance expired / Outstanding Dues: <strong>₹${currentIdCardMember.amountDue.toFixed(2)}</strong>.
        <br><button class="btn btn-primary btn-sm" style="margin-top: 10px;" onclick="triggerBarcodeRecharge(30, 1499, '1 Month Pass')"><i class="fa-solid fa-bolt"></i> Recharge ₹1,499 Pass To Unlock Gate</button>
      </div>
    `;
    showToast(`🚫 GATE LOCKED: Barcode deactivated / Recharge required for ${currentIdCardMember.name}`, 'danger');
  }
}

export function flipIdCard() {
  document.getElementById('mainFlipCard').classList.toggle('flipped');
}

// --- THE CHEAT CODE ---
// Force it into the global scope so index.html can click it
window.flipIdCard = flipIdCard;