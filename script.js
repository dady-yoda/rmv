'use strict';

/* ═══════════════════════════════════════════
   DONOR DATA
   Replace/extend this array with real data
═══════════════════════════════════════════ */
const DONORS = [
  { name: 'Ananya Krishnamurthy',  amount: 5000 },
  { name: 'Rohit Sharma',          amount: 3750 },
  { name: 'Priya Nair',            amount: 2500 },
  { name: 'Suresh Babu',           amount: 2000 },
  { name: 'Meera Venkatesh',       amount: 1500 },
  { name: 'Aditya Rao',            amount: 1250 },
  { name: 'Lakshmi Sundaram',      amount: 1000 },
  { name: 'Kiran Kumar',           amount:  750 },
  { name: 'Divya Menon',           amount:  500 },
  { name: 'Arjun Patil',           amount:  100 },
  { name: 'Sneha Reddy',           amount: 4500 },
  { name: 'Vijay Anand',           amount: 3000 },
  { name: 'Kavitha Gowda',         amount: 1800 },
  { name: 'Rajan Pillai',          amount:  600 },
  { name: 'Pooja Iyer',            amount:  300 },
];

const KIT_PRICE = 250;

/* ─── Utility ─── */
function kitsFromAmount(amount) {
  return (amount / KIT_PRICE).toFixed(1);
}
function kitsLabel(kits) {
  const n = parseFloat(kits);
  return n === 1 ? '1.0 Kit' : `${kits} Kits`;
}
function formatINR(n) {
  return '₹' + Number(n).toLocaleString('en-IN');
}

/* ═══════════════════════════════════════════
   LEADERBOARD (index.html)
═══════════════════════════════════════════ */
function buildLeaderboard() {
  const body = document.getElementById('leaderboardBody');
  if (!body) return;

  const sorted = [...DONORS].sort((a, b) => b.amount - a.amount).slice(0, 10);
  const maxAmount = sorted[0].amount;

  const medals = { 0: 'r1', 1: 'r2', 2: 'r3' };
  const rowClass = { 0: 'gold', 1: 'silver', 2: 'bronze' };
  const medalEmoji = { 0: '1', 1: '2', 2: '3' };

  sorted.forEach((donor, i) => {
    const kits = kitsFromAmount(donor.amount);
    const pct  = Math.round((donor.amount / maxAmount) * 100);
    const row  = document.createElement('div');
    row.className = `leaderboard-row ${rowClass[i] || ''}`;

    row.innerHTML = `
      <div class="rank-badge ${medals[i] || 'rn'}">
        ${i < 3 ? medalEmoji[i] : i + 1}
      </div>
      <div class="donor-name">${donor.name}</div>
      <div class="donor-amount">${formatINR(donor.amount)}</div>
      <div>
        <div class="kits-count">${kitsLabel(kits)}</div>
        <div class="kits-bar-wrap">
          <div class="kits-bar" style="width:${pct}%"></div>
        </div>
      </div>
    `;
    body.appendChild(row);
  });
}

/* ═══════════════════════════════════════════
   COUNTER ANIMATION (Hero stats)
═══════════════════════════════════════════ */
function animateCounters() {
  document.querySelectorAll('.stat-number[data-target]').forEach(el => {
    const target = parseInt(el.dataset.target);
    const duration = 2000;
    const step = target / (duration / 16);
    let current = 0;
    const tick = () => {
      current = Math.min(current + step, target);
      el.textContent = Math.floor(current).toLocaleString('en-IN');
      if (current < target) requestAnimationFrame(tick);
    };
    tick();
  });
}

/* ═══════════════════════════════════════════
   DONATION LOGIC
═══════════════════════════════════════════ */
let currentAmount = 250;

function updateDonationUI(amount) {
  currentAmount = Math.max(0, amount || 0);
  const kits = currentAmount / KIT_PRICE;
  const kitsFixed = kits.toFixed(1);
  const womenHelped = Math.floor(kits);

  // kit preview
  const kitCount = document.getElementById('kitCount');
  const kitImpact = document.getElementById('kitImpact');
  const summaryAmount = document.getElementById('summaryAmount');
  const summaryKits = document.getElementById('summaryKits');
  const summaryWomen = document.getElementById('summaryWomen');
  const donateBtnSub = document.getElementById('donateBtnSub');

  if (kitCount) kitCount.textContent = kitsLabel(kitsFixed);
  if (kitImpact) {
    kitImpact.textContent = womenHelped >= 1
      ? `= ${womenHelped} ${womenHelped > 1 ? 'women' : 'woman'} for 1 month`
      : `= ${kitsFixed} of a monthly kit`;
  }
  if (summaryAmount) summaryAmount.textContent = formatINR(currentAmount);
  if (summaryKits)   summaryKits.textContent   = `${kitsFixed} Kits`;
  if (summaryWomen)  summaryWomen.textContent   = womenHelped || '<1';
  if (donateBtnSub)  donateBtnSub.textContent   = `Donate ${formatINR(currentAmount)} Securely`;
}

function selectQuickAmount(btn) {
  document.querySelectorAll('.quick-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const amount = parseInt(btn.dataset.amount);
  const customInput = document.getElementById('customAmount');
  if (customInput) customInput.value = '';
  updateDonationUI(amount);
}

function bindDonation() {
  // quick buttons
  document.querySelectorAll('.quick-btn').forEach(btn => {
    btn.addEventListener('click', () => selectQuickAmount(btn));
  });

  // custom input
  const customInput = document.getElementById('customAmount');
  if (customInput) {
    customInput.addEventListener('input', () => {
      const val = parseFloat(customInput.value);
      document.querySelectorAll('.quick-btn').forEach(b => b.classList.remove('active'));
      updateDonationUI(isNaN(val) ? 0 : val);
    });
  }
}

/* ═══════════════════════════════════════════
   RAZORPAY INTEGRATION
   Replace key + handler with live credentials
═══════════════════════════════════════════ */
function initiateDonation() {
  if (currentAmount <= 0) {
    alert('Please select or enter a valid donation amount.');
    return;
  }

  // Dynamically load Razorpay SDK
  if (!window.Razorpay) {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = openRazorpay;
    document.head.appendChild(script);
  } else {
    openRazorpay();
  }
}

function openRazorpay() {
  const options = {
    key: 'YOUR_RAZORPAY_KEY_ID',          // Replace with your live key
    amount: currentAmount * 100,           // Razorpay uses paise
    currency: 'INR',
    name: 'Rotaract Club of RMV',
    description: `Menstrual Hygiene Kit Donation – ${(currentAmount / KIT_PRICE).toFixed(1)} Kit(s)`,
    image: 'https://i.imgur.com/n9R29aN.png', // Replace with club logo URL
    handler: function (response) {
      // Send response.razorpay_payment_id to your server for verification
      alert(`Thank you for your generous donation of ${formatINR(currentAmount)}!\nPayment ID: ${response.razorpay_payment_id}`);
    },
    prefill: {
      name: '',    // Pre-fill from login/form if available
      email: '',
      contact: '',
    },
    notes: {
      kits_donated: (currentAmount / KIT_PRICE).toFixed(1),
      club: 'Rotaract Club of RMV',
    },
    theme: { color: '#c2185b' },
    modal: {
      ondismiss: function () {
        console.log('Razorpay modal closed.');
      },
    },
  };

  const rzp = new window.Razorpay(options);
  rzp.on('payment.failed', function (response) {
    alert(`Payment failed: ${response.error.description}`);
  });
  rzp.open();
}

/* ═══════════════════════════════════════════
   NAVBAR SCROLL EFFECT + HAMBURGER
═══════════════════════════════════════════ */
function bindNav() {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');

  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 40);
    });
  }
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });
    // close on link click
    navLinks.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => navLinks.classList.remove('open'));
    });
  }
}

/* ═══════════════════════════════════════════
   INTERSECTION OBSERVER (animate on scroll)
═══════════════════════════════════════════ */
function bindScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        if (e.target.querySelectorAll('.stat-number[data-target]').length) {
          animateCounters();
        }
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll('.hero-stat-row, .kit-card, .leaderboard').forEach(el => {
    observer.observe(el);
  });
}

/* ═══════════════════════════════════════════
   INIT
═══════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  buildLeaderboard();
  bindDonation();
  bindNav();
  bindScrollAnimations();
  updateDonationUI(250); // default
});
