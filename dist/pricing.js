(() => {
  'use strict';

  // Set to the hosted HTTPS checkout URL when Pro sales open.
  const checkoutUrl = '';
  const plan = 'pro';
  window.LissomeAnalytics?.track('pricing_view', {plan});
  // The number comes from dist/tiers.json (via the generated tiers-data.js), never typed by hand.
  if (typeof lissomeTiers !== 'undefined') document.getElementById('pro-count').textContent = lissomeTiers.pro.length + ' showcase';

  let destination;
  try {
    destination = new URL(checkoutUrl);
  } catch {
    // An empty or invalid checkout URL keeps the waitlist state visible.
  }

  if (destination?.protocol === 'https:' && !destination.username && !destination.password) {
    const checkout = document.getElementById('checkout');
    checkout.href = destination.href;
    checkout.hidden = false;
    document.getElementById('waitlist').hidden = true;
    return;
  }

  const saveInterest = document.getElementById('save-interest');
  const status = document.getElementById('waitlist-status');
  const interestKey = 'forma-pro-interest';
  const savedMessage = 'Pro interest saved on this device. Check this page for updates.';
  try {
    if (localStorage.getItem(interestKey) === 'yes') status.textContent = savedMessage;
  } catch {
    return;
  }
  saveInterest.hidden = false;
  saveInterest.addEventListener('click', () => {
    try {
      localStorage.setItem(interestKey, 'yes');
      status.textContent = savedMessage;
    } catch {
      status.textContent = 'This browser could not save your interest. Check this page for updates.';
    }
  });
})();
