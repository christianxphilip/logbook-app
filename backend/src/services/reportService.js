/**
 * Report Service
 * Generates HTML reports for log entries
 */

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP'
  }).format(amount || 0);
};

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-PH', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

export const generateLogReportHtml = (log) => {
  const {
    date,
    opening,
    closing,
    expenses,
    openingChecklist,
    closingChecklist
  } = log;

  const calc = closing.calculated || {};

  // Helper to generate checklist summary
  const renderChecklist = (checklist, title) => {
    if (!checklist) return '';

    const incompleteItems = checklist.items ? checklist.items.filter(item => !item.completed) : [];
    const hasIncomplete = incompleteItems.length > 0;

    return `
      <div style="margin-bottom: 15px; padding: 10px; border: 1px solid #eee; border-radius: 4px;">
        <div style="font-weight: bold; margin-bottom: 5px;">${title}</div>
        ${hasIncomplete ? `<p style="color: #d9534f; margin: 5px 0;">⚠️ <strong>${incompleteItems.length} Incomplete Items</strong></p>` : '<p style="color: #5cb85c; margin: 5px 0;">✓ All items completed</p>'}
        ${checklist.justification ? `<p style="margin: 5px 0;"><strong>Justification:</strong> ${checklist.justification}</p>` : ''}
        ${checklist.turnover ? `<p style="margin: 5px 0;"><strong>Turnover Notes:</strong> ${checklist.turnover}</p>` : ''}
      </div>
    `;
  };

  // Helper to generate expense rows
  const renderExpenses = (expenses) => {
    if (!expenses || expenses.length === 0) {
      return '<p>No expenses recorded.</p>';
    }

    const itemsHtml = expenses
      .map(
        (exp) => `
      <tr>
        <td style="padding: 8px; border-bottom: 1px solid #eee;">${exp.name}</td>
        <td style="padding: 8px; border-bottom: 1px solid #eee;">${exp.deductedFrom}</td>
        <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">${formatCurrency(exp.amount)}</td>
      </tr>
    `
      )
      .join('');

    const totalExpenses = expenses.reduce((sum, exp) => sum + (exp.amount || 0), 0);

    return `
      <table style="width: 100%; border-collapse: collapse;">
        <thead>
          <tr style="background-color: #f8f9fa;">
            <th style="padding: 8px; text-align: left; border-bottom: 2px solid #dee2e6;">Expense</th>
            <th style="padding: 8px; text-align: left; border-bottom: 2px solid #dee2e6;">Source</th>
            <th style="padding: 8px; text-align: right; border-bottom: 2px solid #dee2e6;">Amount</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
        </tbody>
        <tfoot>
          <tr style="font-weight: bold; background-color: #f8f9fa;">
            <td colspan="2" style="padding: 8px; text-align: right;">Total Expenses:</td>
            <td style="padding: 8px; text-align: right;">${formatCurrency(totalExpenses)}</td>
          </tr>
        </tfoot>
      </table>
    `;
  };

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 800px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px; }
        .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #007bff; padding-bottom: 10px; }
        .section { margin-bottom: 30px; }
        .section-title { font-size: 18px; font-weight: bold; color: #007bff; margin-bottom: 15px; border-left: 4px solid #007bff; padding-left: 10px; }
        .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        .card { background: #f8f9fa; padding: 15px; border-radius: 4px; }
        .label { font-weight: bold; color: #555; }
        .value { float: right; }
        .discrepancy-box { padding: 15px; border-radius: 4px; margin-top: 10px; font-weight: bold; }
        .shortage { background-color: #f8d7da; color: #721c24; border: 1px solid #f5c6cb; }
        .surplus { background-color: #fff3cd; color: #856404; border: 1px solid #ffeeba; }
        .balanced { background-color: #d4edda; color: #155724; border: 1px solid #c3e6cb; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Logbook Report</h1>
          <p>${formatDate(date)}</p>
        </div>

        <div class="section">
          <div class="section-title">Staff Information</div>
          <div class="grid">
            <div class="card"><span class="label">Opening Staff:</span> <span class="value">${opening.staff || 'N/A'}</span></div>
            <div class="card"><span class="label">Closing Staff:</span> <span class="value">${closing.staff || 'N/A'}</span></div>
          </div>
        </div>

        <div class="section">
          <div class="section-title">Remittances</div>
          <div class="card">
            <div style="margin-bottom: 8px;"><span class="label">Remittance Cash:</span> <span class="value">${formatCurrency(calc.remittanceCash)}</span></div>
            <div style="margin-bottom: 8px;"><span class="label">Remittance GCash:</span> <span class="value">${formatCurrency(calc.remittanceGcash)}</span></div>
            <div style="margin-bottom: 8px; border-top: 1px solid #ddd; padding-top: 8px; font-weight: bold;">
              <span class="label">Total Remittance:</span> <span class="value">${formatCurrency((calc.remittanceCash || 0) + (calc.remittanceGcash || 0))}</span>
            </div>
          </div>
        </div>

        <div class="section">
          <div class="section-title">Logbook Summary & Discrepancy</div>
          <div class="card">
            <div style="margin-bottom: 8px;"><span class="label">ON POS Net:</span> <span class="value">${formatCurrency(calc.onPosNet)}</span></div>
            <div style="margin-bottom: 8px;"><span class="label">ON HAND Net:</span> <span class="value">${formatCurrency(calc.onHandNet)}</span></div>
            <div style="margin-bottom: 8px; border-top: 1px solid #ddd; padding-top: 8px;"><span class="label">Expenses (Cash Register):</span> <span class="value">${formatCurrency(calc.totalExpensesCashRegister)}</span></div>
            
            <div class="discrepancy-box ${Math.abs(calc.discrepancy) < 0.01 ? 'balanced' : calc.discrepancy < 0 ? 'shortage' : 'surplus'}">
              <span class="label">Total Discrepancy:</span> <span class="value">${formatCurrency(calc.discrepancy)}</span>
              <div style="font-size: 12px; margin-top: 5px; font-weight: normal;">
                Cash Discrepancy: ${formatCurrency(calc.discrepancyCash)} | GCash Discrepancy: ${formatCurrency(calc.discrepancyGcash)}
              </div>
            </div>
          </div>
        </div>

        <div class="section">
          <div class="section-title">Inventory (Opening vs Closing)</div>
          ${(!opening.inventory || opening.inventory.length === 0) && (!closing.inventory || closing.inventory.length === 0)
      ? '<p>No inventory recorded.</p>'
      : `
            <table style="width: 100%; border-collapse: collapse;">
              <thead>
                <tr style="background-color: #f8f9fa;">
                  <th style="padding: 8px; text-align: left; border-bottom: 2px solid #dee2e6;">Item</th>
                  <th style="padding: 8px; text-align: right; border-bottom: 2px solid #dee2e6;">Opening</th>
                  <th style="padding: 8px; text-align: right; border-bottom: 2px solid #dee2e6;">Closing</th>
                  <th style="padding: 8px; text-align: right; border-bottom: 2px solid #dee2e6;">Diff</th>
                </tr>
              </thead>
              <tbody>
                ${(opening.inventory || []).map((openItem, idx) => {
        const closeItem = (closing.inventory || []).find(i => String(i.item) === String(openItem.item)) || { count: 0 };
        const diff = closeItem.count - openItem.count;
        return `
                    <tr>
                      <td style="padding: 8px; border-bottom: 1px solid #eee;">${openItem.itemName} (${openItem.unit})</td>
                      <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">${openItem.count}</td>
                      <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">${closeItem.count}</td>
                      <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right; color: ${diff < 0 ? '#d9534f' : diff > 0 ? '#5cb85c' : '#333'}">
                        ${diff > 0 ? '+' : ''}${diff}
                      </td>
                    </tr>
                  `;
      }).join('')}
              </tbody>
            </table>
          `}
        </div>

        <div class="section">
          <div class="section-title">Detailed Balances (POS vs HAND)</div>
          <table style="width: 100%; border-collapse: collapse;">
            <thead>
              <tr style="background-color: #f8f9fa;">
                <th style="padding: 8px; text-align: left; border-bottom: 2px solid #dee2e6;">Type</th>
                <th style="padding: 8px; text-align: right; border-bottom: 2px solid #dee2e6;">ON POS</th>
                <th style="padding: 8px; text-align: right; border-bottom: 2px solid #dee2e6;">ON HAND</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="padding: 8px; border-bottom: 1px solid #eee;">Cash</td>
                <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">${formatCurrency(closing.onPos.cash)}</td>
                <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">${formatCurrency(closing.onHand.cash)}</td>
              </tr>
              <tr>
                <td style="padding: 8px; border-bottom: 1px solid #eee;">GCash</td>
                <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">${formatCurrency(closing.onPos.gcash)}</td>
                <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">${formatCurrency(closing.onHand.gcash)}</td>
              </tr>
              <tr>
                <td style="padding: 8px; border-bottom: 1px solid #eee;">Grab</td>
                <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">${formatCurrency(closing.onPos.grab)}</td>
                <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">${formatCurrency(closing.onHand.grab)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="section">
          <div class="section-title">Expenses</div>
          ${renderExpenses(expenses)}
        </div>

        <div class="section">
          <div class="section-title">Checklists Summary</div>
          ${renderChecklist(openingChecklist, 'Opening Checklist')}
          ${renderChecklist(closingChecklist, 'Closing Checklist')}
        </div>
      </div>
    </body>
    </html>
  `;
};
