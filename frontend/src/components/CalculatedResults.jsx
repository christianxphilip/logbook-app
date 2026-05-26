import { formatWithCommas } from '../utils/formatNumber';
import { useEffect, useState, useMemo } from 'react';

const CalculatedResults = ({ opening, closing, expenses, replenishment }) => {
  const [calculated, setCalculated] = useState({
    onPosGross: 0,
    onPosNet: 0,
    onHandGross: 0,
    onHandNet: 0,
    discrepancy: 0,
    discrepancyCash: 0,
    discrepancyGcash: 0,
    remittanceCash: 0,
    remittanceGcash: 0,
    totalExpensesCashRegister: 0
  });

  useEffect(() => {
    // Extract values
    const openingCash = opening?.cash || 0;
    const onPosCash = closing?.onPos?.cash || 0;
    const onPosGcash = closing?.onPos?.gcash || 0;
    const onPosGrab = closing?.onPos?.grab || 0;
    const onHandCash = closing?.onHand?.cash || 0;
    const onHandGcash = closing?.onHand?.gcash || 0;
    const onHandGrab = closing?.onHand?.grab || 0;

    // 1. ON POS Gross = Cash + GCash + Grab
    const onPosGross = onPosCash + onPosGcash + onPosGrab;

    // 2. ON POS Net = ON POS Gross - Opening Cash
    const onPosNet = onPosGross - openingCash;

    // 3. ON HAND Gross = Cash + GCash + Grab
    const onHandGross = onHandCash + onHandGcash + onHandGrab;

    // 4. ON HAND Net = ON HAND Gross - Opening Cash
    const onHandNet = onHandGross - openingCash;

    // 5. Total Expenses (Cash Register)
    const totalExpensesCashRegister = expenses
      ? expenses
        .filter((expense) => expense.deductedFrom === 'cashRegister')
        .reduce((sum, expense) => sum + (expense.amount || 0), 0)
      : 0;

    // 6. Discrepancy = (ON HAND Net - ON POS Net) + (Total Expenses Cash Register)
    const discrepancy = (onHandNet - onPosNet) + totalExpensesCashRegister;

    // 6a. Cash Discrepancy = (ON HAND Cash - ON POS Cash) + (Total Expenses Cash Register)
    const discrepancyCash = (onHandCash - onPosCash) + totalExpensesCashRegister;

    // 6b. GCash Discrepancy = ON HAND GCash - ON POS GCash
    const discrepancyGcash = onHandGcash - onPosGcash;

    // 7. Remittance Cash = ON HAND Cash - Opening Cash
    const remittanceCash = onHandCash - openingCash;

    // 8. Remittance GCash = ON HAND GCash
    const remittanceGcash = onHandGcash;

    setCalculated({
      onPosGross,
      onPosNet,
      onHandGross,
      onHandNet,
      discrepancy,
      discrepancyCash,
      discrepancyGcash,
      remittanceCash,
      remittanceGcash,
      totalExpensesCashRegister
    });
  }, [opening, closing, expenses]);

  const ResultRow = ({ label, value, highlight = false }) => (
    <div
      className={`flex justify-between py-2 border-b border-gray-200 ${highlight ? 'font-semibold bg-yellow-50' : ''
        }`}
    >
      <span className="text-gray-700">{label}</span>
      <span className={`${value < 0 ? 'text-red-600' : 'text-gray-900'}`}>
        ₱{formatWithCommas(value)}
      </span>
    </div>
  );

  // Compute closing petty and change fund including replenishment
  const pettyExpenses = useMemo(() => {
    return expenses
      ? expenses
        .filter((e) => e.deductedFrom === 'petty')
        .reduce((sum, e) => sum + (e.amount || 0), 0)
      : 0;
  }, [expenses]);

  const changeFundExpenses = useMemo(() => {
    return expenses
      ? expenses
        .filter((e) => e.deductedFrom === 'changeFund')
        .reduce((sum, e) => sum + (e.amount || 0), 0)
      : 0;
  }, [expenses]);

  const totalClosingPetty = useMemo(() => {
    const countedPetty = typeof closing?.petty === 'number' ? closing.petty : 0;
    const pettyRepl = replenishment?.petty || 0;
    return countedPetty + pettyRepl;
  }, [closing, replenishment]);

  const totalClosingChangeFund = useMemo(() => {
    const countedCF = typeof closing?.changeFund === 'number' ? closing.changeFund : 0;
    const cfRepl = replenishment?.changeFund || 0;
    return countedCF + cfRepl;
  }, [closing, replenishment]);

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">
        Summary & Remittance
      </h2>

      <div className="space-y-1">
        {/* Closing fund totals */}
        <div className="mb-2 p-3 bg-blue-50 border border-blue-200 rounded-md">
          <div className="text-sm font-semibold text-gray-700 mb-2">Closing Funds</div>
          <ResultRow label="Total Petty (Closing)" value={totalClosingPetty} />
          <ResultRow label="Total Change Fund (Closing)" value={totalClosingChangeFund} />
        </div>
        <ResultRow
          label="Total Expenses (Cash Register)"
          value={calculated.totalExpensesCashRegister}
        />

        {/* Discrepancy with highlighting */}
        <div className={`p-4 rounded-md border-2 mt-4 ${Math.abs(calculated.discrepancy) < 0.01
          ? 'bg-gray-50 border-gray-300'
          : calculated.discrepancy < 0
            ? 'bg-red-50 border-red-400'
            : 'bg-yellow-50 border-yellow-400'
          }`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold text-gray-700">Discrepancy</span>
            {Math.abs(calculated.discrepancy) < 0.01 && (
              <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full font-semibold">
                ✓ BALANCED
              </span>
            )}
            {calculated.discrepancy < -0.01 && (
              <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full font-semibold">
                ⚠ SHORTAGE
              </span>
            )}
            {calculated.discrepancy > 0.01 && (
              <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full font-semibold">
                ⚠ SURPLUS
              </span>
            )}
          </div>
          <div className={`text-2xl font-bold ${Math.abs(calculated.discrepancy) < 0.01
            ? 'text-gray-900'
            : calculated.discrepancy < 0
              ? 'text-red-600'
              : 'text-yellow-600'
            }`}>
            ₱{formatWithCommas(calculated.discrepancy)}
          </div>
          <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-gray-200 border-opacity-50">
            <div className="text-xs">
              <span className="text-gray-500 block text-[10px] uppercase font-bold">Cash Discrepancy</span>
              <span className={calculated.discrepancyCash < 0 ? 'text-red-600 font-semibold' : 'text-gray-700'}>
                ₱{formatWithCommas(calculated.discrepancyCash)}
              </span>
            </div>
            <div className="text-xs">
              <span className="text-gray-500 block text-[10px] uppercase font-bold">GCash Discrepancy</span>
              <span className={calculated.discrepancyGcash < 0 ? 'text-red-600 font-semibold' : 'text-gray-700'}>
                ₱{formatWithCommas(calculated.discrepancyGcash)}
              </span>
            </div>
          </div>
          <div className="text-xs text-gray-500 mt-2 italic">
            = (HAND Net: ₱{formatWithCommas(calculated.onHandNet)} - POS Net: ₱{formatWithCommas(calculated.onPosNet)}) + Exp (CR): ₱{formatWithCommas(calculated.totalExpensesCashRegister)}
          </div>
        </div>

        {/* Payments Section */}
        <div className="mt-4 pt-4 border-t-2 border-gray-300">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Payments</h3>
          <ResultRow label="GCash Payments (POS)" value={closing?.onPos?.gcash || 0} />
          <ResultRow label="Cash Payments (POS Net)" value={(closing?.onPos?.cash || 0) - (opening?.cash || 0)} />
        </div>

        <div className="mt-4 pt-4 border-t-2 border-gray-300">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Remittance</h3>
          <ResultRow label="Cash Remittance" value={calculated.remittanceCash} />
          <ResultRow label="GCash Remittance" value={calculated.remittanceGcash} />
        </div>
      </div>

      {/* Warning/Success Messages */}
      {Math.abs(calculated.discrepancy) < 0.01 ? (
        <div className="mt-4 p-4 bg-green-100 border border-green-300 rounded-md">
          <div className="flex items-start">
            <span className="text-green-600 text-xl mr-2">✓</span>
            <div>
              <div className="font-semibold text-green-800">Perfectly Balanced</div>
              <div className="text-sm text-green-700 mt-1">
                Your counts match! Everything is tallied correctly.
              </div>
            </div>
          </div>
        </div>
      ) : calculated.discrepancy < 0 ? (
        <div className="mt-4 p-4 bg-red-100 border border-red-300 rounded-md">
          <div className="flex items-start">
            <span className="text-red-600 text-xl mr-2">⚠️</span>
            <div>
              <div className="font-semibold text-red-800">Shortage Detected</div>
              <div className="text-sm text-red-700 mt-1">
                You are short by ₱{formatWithCommas(Math.abs(calculated.discrepancy))}. Please verify your counts.
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-4 p-4 bg-yellow-100 border border-yellow-300 rounded-md">
          <div className="flex items-start">
            <span className="text-yellow-600 text-xl mr-2">⚠️</span>
            <div>
              <div className="font-semibold text-yellow-800">Surplus Detected</div>
              <div className="text-sm text-yellow-700 mt-1">
                You have an excess of ₱{formatWithCommas(calculated.discrepancy)}. Please verify your counts.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalculatedResults;

