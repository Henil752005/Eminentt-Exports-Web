/* ============================================================
   EMINENTT EXPORTS — Dynamic RFQ Calculator & Lead Time Logic
   ============================================================ */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const incotermSelect = document.getElementById('rfq-incoterm');
    const portSelect = document.getElementById('rfq-port');
    const qtyInput = document.getElementById('rfq-qty');
    const estLeadTimeEl = document.getElementById('est-lead-time');
    const estSlaEl = document.getElementById('est-sla');

    function updateSummary() {
      if (!qtyInput) return;
      const qty = parseFloat(qtyInput.value) || 0;
      
      let baseLeadDays = 7;
      if (qty > 100) baseLeadDays = 14;
      if (qty > 500) baseLeadDays = 25;

      const incoterm = incotermSelect ? incotermSelect.value : 'FOB';
      if (incoterm === 'CIF' || incoterm === 'DDP') baseLeadDays += 10;

      if (estLeadTimeEl) {
        estLeadTimeEl.textContent = `${baseLeadDays} - ${baseLeadDays + 5} Business Days`;
      }
      if (estSlaEl) {
        estSlaEl.textContent = 'SLA Guaranteed Response within 4 Hours';
      }
    }

    if (incotermSelect) incotermSelect.addEventListener('change', updateSummary);
    if (portSelect) portSelect.addEventListener('change', updateSummary);
    if (qtyInput) qtyInput.addEventListener('input', updateSummary);

    updateSummary();
  });
})();
