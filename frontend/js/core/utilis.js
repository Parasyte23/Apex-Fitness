// 0. XSS Protection Helper
export function escapeHTML(str) {
  if (typeof str !== 'string') return str;
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast-item toast-${type}`;
  let icon = 'fa-circle-info';
  if (type === 'success') icon = 'fa-circle-check';
  if (type === 'danger') icon = 'fa-circle-xmark';
  if (type === 'cyan') icon = 'fa-shield-halved';

  toast.innerHTML = `<i class="fa-solid ${icon}"></i> <span>${escapeHTML(message)}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

// Web Audio API Synthesizer Sound FX
export function playGateSound(type) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'success') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } else {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, ctx.currentTime);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    }
  } catch (e) { console.log('Audio FX Error:', e); }
}


// TDEE & Macro Calculation Engine
export function calculateTDEEAndMacros() {
  const weight = parseFloat(document.getElementById('calc-weight').value) || 70;
  const height = parseFloat(document.getElementById('calc-height').value) || 175;
  const age = parseFloat(document.getElementById('calc-age').value) || 25;
  const activity = parseFloat(document.getElementById('calc-activity').value) || 1.55;
  const goal = document.getElementById('calc-goal').value;

  // Harris-Benedict BMR (Male Standard)
  const bmr = (10 * weight) + (6.25 * height) - (5 * age) + 5;
  let tdee = bmr * activity;

  if (goal === 'lose') tdee *= 0.8;
  if (goal === 'gain') tdee *= 1.15;

  const targetCals = Math.round(tdee);
  const proteinGrams = Math.round(weight * 2.2); // 2.2g per kg bodyweight
  const fatGrams = Math.round((targetCals * 0.25) / 9);
  const carbGrams = Math.round((targetCals - (proteinGrams * 4 + fatGrams * 9)) / 4);

  document.getElementById('macro-calories').innerText = `${targetCals.toLocaleString()} kcal`;
  document.getElementById('macro-protein').innerText = `${proteinGrams} g`;
  document.getElementById('macro-carbs').innerText = `${carbGrams} g`;
  document.getElementById('macro-fats').innerText = `${fatGrams} g`;

  document.getElementById('tdee-output-box').style.display = 'block';
  playGateSound('success');
  showToast(`⚡ Macro Target Calculated: ${targetCals} kcal / ${proteinGrams}g Protein!`, 'cyan');
}