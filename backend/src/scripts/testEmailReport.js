import { generateLogReportHtml } from '../services/reportService.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const mockLog = {
    date: new Date(),
    opening: {
        staff: 'John Doe',
        cash: 5000,
        petty: 1000,
        changeFund: 2000
    },
    closing: {
        staff: 'Jane Smith',
        onPos: { cash: 15000, gcash: 5000, grab: 2000 },
        onHand: { cash: 14900, gcash: 5000, grab: 2000 },
        petty: 900,
        changeFund: 2000,
        calculated: {
            onPosGross: 22000,
            onPosNet: 17000,
            onHandGross: 21900,
            onHandNet: 16900,
            discrepancy: -50,
            discrepancyCash: -50,
            discrepancyGcash: 0,
            totalExpensesCashRegister: 50
        }
    },
    expenses: [
        { name: 'Coffee Beans', amount: 50, deductedFrom: 'cashRegister' }
    ],
    openingChecklist: {
        items: [
            { task: 'Clean bar', completed: true },
            { task: 'Check inventory', completed: false }
        ],
        justification: 'Inventory check skipped due to rush',
        turnover: 'Everything looks good'
    },
    closingChecklist: {
        items: [
            { task: 'Mop floor', completed: true },
            { task: 'Lock door', completed: true }
        ],
        turnover: 'Busy shift, coffee machine needs cleaning tomorrow'
    }
};

const html = generateLogReportHtml(mockLog);
const outputPath = path.join(__dirname, '../../test-report.html');

fs.writeFileSync(outputPath, html);
console.log(`Test report generated at: ${outputPath}`);
console.log('You can open this file in a browser to verify the layout.');
