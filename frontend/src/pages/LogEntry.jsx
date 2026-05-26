import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import OpeningBalanceForm from '../components/OpeningBalanceForm';
import ClosingForm from '../components/ClosingForm';
import ExpensesForm from '../components/ExpensesForm';
import CalculatedResults from '../components/CalculatedResults';
import ConfirmationModal from '../components/ConfirmationModal';
import ChecklistModal from '../components/ChecklistModal';
import UnlockJustificationModal from '../components/UnlockJustificationModal';
import { createLog, updateLog, getLogById, getLatestLog, lockOpening, unlockOpening } from '../services/logService';
import { getChecklistTemplates } from '../services/checklistService';
import { getActiveInventory } from '../services/inventoryService';
import { formatDateForInput } from '../utils/formatNumber';
import { useAuth } from '../context/AuthContext';

const LogEntry = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmData, setConfirmData] = useState(null);
  const [draftRestored, setDraftRestored] = useState(false);
  const [showOpeningChecklist, setShowOpeningChecklist] = useState(false);
  const [showClosingChecklist, setShowClosingChecklist] = useState(false);
  const [showUnlockModal, setShowUnlockModal] = useState(false);
  const [previousClosingRemarks, setPreviousClosingRemarks] = useState('');
  // Initialize openingLocked from localStorage for new entries
  const [openingLocked, setOpeningLocked] = useState(() => {
    if (!id) {
      const savedLockState = localStorage.getItem('logbook_opening_locked');
      return savedLockState === 'true';
    }
    return false;
  });
  const [checklistTemplates, setChecklistTemplates] = useState({
    opening: [],
    closing: []
  });

  const [formData, setFormData] = useState(() => {
    // Try to load from localStorage first (draft recovery)
    const savedDraft = localStorage.getItem('logbook_draft');
    if (savedDraft && !id) {
      try {
        const parsed = JSON.parse(savedDraft);
        console.log('Restored draft from localStorage');
        setDraftRestored(true);
        return parsed;
      } catch (e) {
        console.error('Failed to parse saved draft:', e);
      }
    }

    // Default initial state
    return {
      date: formatDateForInput(new Date()),
      opening: {
        staff: '',
        cash: 0,
        petty: 0,
        changeFund: 0,
        inventory: []
      },
      replenishment: {
        petty: 0,
        changeFund: 0
      },
      closing: {
        staff: '',
        onPos: { cash: 0, gcash: 0, grab: 0 },
        onHand: { cash: 0, gcash: 0, grab: 0 },
        petty: 0,
        changeFund: 0,
        inventory: []
      },
      expenses: [],
      openingChecklist: {
        items: [],
        turnover: '',
        justification: '',
        completedAt: null
      },
      closingChecklist: {
        items: [],
        turnover: '',
        justification: '',
        completedAt: null
      }
    };
  });

  // Auto-save to localStorage whenever formData changes
  useEffect(() => {
    if (!id) {
      // Only auto-save for new entries (not when editing)
      const hasData =
        formData.opening.staff ||
        formData.opening.cash > 0 ||
        formData.expenses.length > 0 ||
        formData.closing.staff ||
        formData.closing.onPos.cash > 0;

      if (hasData) {
        localStorage.setItem('logbook_draft', JSON.stringify(formData));
        console.log('Auto-saved to localStorage');
      }
    }
  }, [formData, id]);

  // Save openingLocked state to localStorage for new entries
  useEffect(() => {
    if (!id) {
      localStorage.setItem('logbook_opening_locked', openingLocked.toString());
    }
  }, [openingLocked, id]);

  // Load existing log if editing, or latest log if creating new
  useEffect(() => {
    if (id) {
      loadLog();
    } else {
      // Check if there's a saved draft
      const savedDraft = localStorage.getItem('logbook_draft');
      if (savedDraft) {
        // Draft already loaded in initial state
        console.log('Using saved draft');
      } else {
        // When creating new log, load latest log to populate opening balances
        loadLatestLog();
      }
    }
  }, [id]);

  // Load checklist templates
  useEffect(() => {
    const loadTemplates = async () => {
      try {
        const [openingResponse, closingResponse] = await Promise.all([
          getChecklistTemplates('opening'),
          getChecklistTemplates('closing')
        ]);

        setChecklistTemplates({
          opening: openingResponse.data || [],
          closing: closingResponse.data || []
        });

        // Initialize checklist items if creating new entry
        if (!id && formData.openingChecklist.items.length === 0) {
          setFormData(prev => ({
            ...prev,
            openingChecklist: {
              items: (openingResponse.data || []).map(template => ({
                task: template.task,
                category: template.category || 'shared',
                completed: false,
                completedAt: null
              })),
              turnover: '',
              justification: '',
              completedAt: null
            },
            closingChecklist: {
              items: (closingResponse.data || []).map(template => ({
                task: template.task,
                category: template.category || 'shared',
                completed: false,
                completedAt: null
              })),
              turnover: '',
              justification: '',
              completedAt: null
            }
          }));
        }
      } catch (error) {
        console.error('Failed to load checklist templates:', error);
      }
    };

    loadTemplates();
  }, [id]);

  // Load inventory items
  useEffect(() => {
    const loadInventory = async () => {
      if (id) return; // Don't reload if editing existing log
      try {
        const response = await getActiveInventory();
        if (response.success && response.data) {
          const inventoryItems = response.data.map(item => ({
            item: item._id,
            itemName: item.name,
            unit: item.unit,
            count: 0
          }));

          setFormData(prev => ({
            ...prev,
            opening: {
              ...prev.opening,
              inventory: inventoryItems
            },
            closing: {
              ...prev.closing,
              inventory: inventoryItems
            }
          }));
        }
      } catch (error) {
        console.error('Failed to load inventory items:', error);
      }
    };

    loadInventory();
  }, [id]);

  // Check for previous closing turnover
  useEffect(() => {
    const checkPreviousTurnover = async () => {
      if (!id) {
        try {
          console.log('=== FETCHING PREVIOUS TURNOVER ===');
          const response = await getLatestLog();
          console.log('Latest log response:', response);

          if (response.success && response.data.logs && response.data.logs.length > 0) {
            const latestLog = response.data.logs[0];
            console.log('Latest log full object:', JSON.stringify(latestLog, null, 2));
            console.log('Latest log date:', latestLog.date);
            console.log('Latest log ID:', latestLog._id);
            console.log('Closing checklist:', latestLog.closingChecklist);

            // Check BOTH 'turnover' (new) and 'remarks' (old) for backward compatibility
            const turnoverText = latestLog.closingChecklist?.turnover || latestLog.closingChecklist?.remarks || '';
            console.log('Turnover field value:', latestLog.closingChecklist?.turnover);
            console.log('Remarks field value:', latestLog.closingChecklist?.remarks);
            console.log('Final turnoverText:', turnoverText);

            // Only show if there's actual text
            if (turnoverText.trim() !== '') {
              console.log('✅ Setting previous closing remarks:', turnoverText);
              setPreviousClosingRemarks(turnoverText);
            } else {
              console.log('❌ No turnover notes found or empty');
              setPreviousClosingRemarks(''); // Clear if no turnover
            }
          } else {
            console.log('❌ No logs found in response');
            setPreviousClosingRemarks('');
          }
        } catch (error) {
          console.error('❌ Error fetching previous turnover:', error);
          setPreviousClosingRemarks(''); // Clear on error
        }
      }
    };

    checkPreviousTurnover();
  }, [id]);

  const loadLatestLog = async () => {
    try {
      const response = await getLatestLog();
      if (response.success && response.data.logs && response.data.logs.length > 0) {
        const latestLog = response.data.logs[0];

        // Auto-fill opening petty and change fund only (not cash)
        setFormData(prev => ({
          ...prev,
          opening: {
            ...prev.opening,
            staff: '', // Staff name should be entered fresh
            cash: 0, // Cash NOT auto-filled - user enters manually
            petty: latestLog.closing?.petty || 0,
            changeFund: latestLog.closing?.changeFund || 0,
            inventory: (latestLog.closing?.inventory && latestLog.closing.inventory.length > 0)
              ? latestLog.closing.inventory.map(i => ({ ...i, count: 0 }))
              : prev.opening.inventory
          }
        }));
      }
    } catch (err) {
      // Silently fail - user can enter values manually
      console.log('No previous log found or error loading:', err);
    }
  };

  const loadLog = async () => {
    try {
      setLoading(true);
      const response = await getLogById(id);
      if (response.success) {
        const log = response.data;
        setFormData({
          date: formatDateForInput(log.date),
          opening: log.opening,
          replenishment: log.replenishment || {
            petty: 0,
            changeFund: 0
          },
          closing: {
            staff: log.closing.staff,
            onPos: log.closing.onPos,
            onHand: log.closing.onHand,
            petty: log.closing.petty,
            changeFund: log.closing.changeFund,
            inventory: log.closing.inventory || []
          },
          expenses: log.expenses,
          openingChecklist: log.openingChecklist || {
            items: [],
            turnover: '',
            justification: '',
            completedAt: null
          },
          closingChecklist: log.closingChecklist || {
            items: [],
            turnover: '',
            justification: '',
            completedAt: null
          }
        });
        setOpeningLocked(log.openingLocked || false);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load log entry');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validation 1: Check if opening cash is 0
    const openingCash = formData.opening?.cash || 0;
    if (openingCash === 0) {
      setError('Opening cash cannot be 0. Please enter the opening cash amount.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Validation 2: Check if closing ON POS cash is 0
    const onPosCash = formData.closing?.onPos?.cash || 0;
    if (onPosCash === 0) {
      setError('Closing ON POS cash cannot be 0. Please count and enter the closing cash amount.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Validation 3: Check if closing ON HAND cash is 0
    const onHandCash = formData.closing?.onHand?.cash || 0;
    if (onHandCash === 0) {
      setError('Closing ON HAND cash cannot be 0. Please count and enter the actual cash amount.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Validation 4: Check opening checklist - incomplete items without justification
    const openingIncomplete = formData.openingChecklist.items.filter(item => !item.completed).length;
    if (openingIncomplete > 0 && (!formData.openingChecklist.justification || formData.openingChecklist.justification.trim() === '')) {
      setError(`Opening checklist has ${openingIncomplete} incomplete item(s). Please provide justification for incomplete tasks.`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Validation 5: Check closing checklist - incomplete items without justification
    const closingIncomplete = formData.closingChecklist.items.filter(item => !item.completed).length;
    if (closingIncomplete > 0 && (!formData.closingChecklist.justification || formData.closingChecklist.justification.trim() === '')) {
      setError(`Closing checklist has ${closingIncomplete} incomplete item(s). Please provide justification for incomplete tasks.`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Validation 6: Check if opening is locked
    if (!openingLocked) {
      setError('Please lock opening balances before submitting the log entry.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Calculate discrepancy and other values for confirmation
    const onPosGcash = formData.closing?.onPos?.gcash || 0;
    const onPosGrab = formData.closing?.onPos?.grab || 0;
    const onHandGcash = formData.closing?.onHand?.gcash || 0;
    const onHandGrab = formData.closing?.onHand?.grab || 0;

    const onPosGross = onPosCash + onPosGcash + onPosGrab;
    const onPosNet = onPosGross - openingCash;
    const onHandGross = onHandCash + onHandGcash + onHandGrab;
    const onHandNet = onHandGross - openingCash;

    const totalExpensesCashRegister = formData.expenses
      ? formData.expenses
        .filter((expense) => expense.deductedFrom === 'cashRegister')
        .reduce((sum, expense) => sum + (expense.amount || 0), 0)
      : 0;

    // Calculate: Discrepancy = (ON HAND Net - ON POS Net) + Expenses (CR)
    const discrepancy = (onHandNet - onPosNet) + totalExpensesCashRegister;

    // Show confirmation modal with calculated data and validation warnings
    setConfirmData({
      discrepancy,
      onPosNet,
      onHandNet,
      totalExpenses: totalExpensesCashRegister,
      isEdit: !!id,
      openingIncomplete,
      closingIncomplete,
      hasOpeningJustification: openingIncomplete > 0 ? (formData.openingChecklist.justification?.trim() !== '') : true,
      hasClosingJustification: closingIncomplete > 0 ? (formData.closingChecklist.justification?.trim() !== '') : true
    });
    setShowConfirmModal(true);
  };

  const handleConfirmSave = async () => {
    setLoading(true);

    try {
      console.log('=== SAVING LOG ===');
      console.log('Full formData:', JSON.stringify(formData, null, 2));
      console.log('Closing checklist being saved:', formData.closingChecklist);
      console.log('Closing turnover:', formData.closingChecklist?.turnover);

      // Include openingLocked in the form data
      const logData = {
        ...formData,
        openingLocked: openingLocked
      };

      const response = id
        ? await updateLog(id, logData)
        : await createLog(logData);

      console.log('Save response:', response);
      console.log('Saved closingChecklist:', response.data?.closingChecklist);

      if (response.success) {
        setSuccess(id ? 'Log updated successfully!' : 'Log created successfully!');
        setShowConfirmModal(false);

        // Clear localStorage draft after successful save
        if (!id) {
          localStorage.removeItem('logbook_draft');
          localStorage.removeItem('logbook_opening_locked');
          console.log('Cleared draft from localStorage');
        }

        setTimeout(() => {
          navigate('/logs');
        }, 1500);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save log entry');
      setShowConfirmModal(false);
    } finally {
      setLoading(false);
    }
  };

  if (loading && id) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  const handleClearDraft = () => {
    if (window.confirm('Are you sure you want to discard the saved draft and start fresh?')) {
      localStorage.removeItem('logbook_draft');
      localStorage.removeItem('logbook_opening_locked');
      setDraftRestored(false);
      setOpeningLocked(false);

      // Reset form to default
      setFormData({
        date: formatDateForInput(new Date()),
        opening: {
          staff: '',
          cash: 0,
          petty: 0,
          changeFund: 0
        },
        replenishment: {
          petty: 0,
          changeFund: 0
        },
        closing: {
          staff: '',
          onPos: { cash: 0, gcash: 0, grab: 0 },
          onHand: { cash: 0, gcash: 0, grab: 0 },
          petty: 0,
          changeFund: 0
        },
        expenses: [],
        openingChecklist: {
          items: checklistTemplates.opening.map(template => ({
            task: template.task,
            category: template.category || 'shared',
            completed: false,
            completedAt: null
          })),
          turnover: '',
          justification: '',
          completedAt: null
        },
        closingChecklist: {
          items: checklistTemplates.closing.map(template => ({
            task: template.task,
            category: template.category || 'shared',
            completed: false,
            completedAt: null
          })),
          turnover: '',
          justification: '',
          completedAt: null
        }
      });

      // Load latest log to populate opening balances
      loadLatestLog();
    }
  };

  const handleOpeningChecklistChange = (checklist) => {
    setFormData({ ...formData, openingChecklist: checklist });
  };

  const handleClosingChecklistChange = (checklist) => {
    setFormData({ ...formData, closingChecklist: checklist });
  };

  const handleOpeningStaffChange = (name) => {
    setFormData({
      ...formData,
      opening: {
        ...formData.opening,
        staff: name
      }
    });
  };

  const handleClosingStaffChange = (name) => {
    setFormData({
      ...formData,
      closing: {
        ...formData.closing,
        staff: name
      }
    });
  };

  const handleLockOpening = async () => {
    try {
      if (id) {
        // Update existing log
        const response = await lockOpening(id, formData.opening.staff || 'staff');
        if (response.success) {
          setOpeningLocked(true);
          setSuccess('Opening balances locked successfully!');
        }
      } else {
        // For new logs, just set the state (will be saved with the log)
        setOpeningLocked(true);
        setSuccess('Opening balances locked! You can now enter expenses and closing data.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to lock opening balances');
    }
  };

  const handleUnlockOpening = () => {
    setShowUnlockModal(true);
  };

  const handleConfirmUnlock = async (justification) => {
    try {
      if (id) {
        const unlockedBy = user?.username || formData.opening.staff || 'staff';
        const response = await unlockOpening(id, justification, unlockedBy);
        if (response.success) {
          setOpeningLocked(false);
          setSuccess('Opening balances unlocked successfully!');
          setShowUnlockModal(false);
        }
      } else {
        // For new logs, just set the state (no API call needed)
        setOpeningLocked(false);
        setSuccess('Opening balances unlocked!');
        setShowUnlockModal(false);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to unlock opening balances');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {id ? 'Edit Log Entry' : 'New Log Entry'}
            </h1>
            <p className="mt-1 text-sm text-gray-600">
              Fill in the details for today's logbook entry
            </p>
          </div>

          {!id && draftRestored && (
            <div className="flex items-center gap-2">
              <div className="flex items-center bg-blue-100 text-blue-800 px-3 py-2 rounded-md text-sm">
                <span className="mr-2">💾</span>
                <span className="font-medium">Draft Restored</span>
              </div>
              <button
                type="button"
                onClick={handleClearDraft}
                className="px-3 py-2 text-sm font-medium text-red-600 bg-red-50 border border-red-200 rounded-md hover:bg-red-100 transition-colors"
              >
                Clear Draft
              </button>
            </div>
          )}

          {!id && !draftRestored && (
            <div className="flex items-center bg-green-100 text-green-800 px-3 py-2 rounded-md text-sm">
              <span className="mr-2">✨</span>
              <span className="font-medium">Auto-Save Enabled</span>
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Alert for previous closing remarks */}
        {previousClosingRemarks && (
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-yellow-800">Note from previous closing staff</h3>
                <div className="mt-2 text-sm text-yellow-700">
                  <p>{previousClosingRemarks}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Date, Staff Names, and Checklist Buttons */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date
              </label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Opening Staff
              </label>
              <input
                type="text"
                value={formData.opening.staff}
                onChange={(e) => handleOpeningStaffChange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 mb-3"
                placeholder="Enter name"
              />
              <button
                type="button"
                onClick={() => setShowOpeningChecklist(true)}
                className="w-full flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors font-medium"
              >
                <span className="mr-2">🌅</span>
                Opening Checklist
                {formData.openingChecklist.items.filter(i => i.completed).length > 0 && (
                  <span className="ml-2 bg-blue-800 px-2 py-0.5 rounded text-xs">
                    {formData.openingChecklist.items.filter(i => i.completed).length}/{formData.openingChecklist.items.length}
                  </span>
                )}
              </button>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Closing Staff
              </label>
              <input
                type="text"
                value={formData.closing.staff}
                onChange={(e) => handleClosingStaffChange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 mb-3"
                placeholder="Enter name"
              />
              <button
                type="button"
                onClick={() => setShowClosingChecklist(true)}
                className="w-full flex items-center justify-center px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors font-medium"
              >
                <span className="mr-2">🌙</span>
                Closing Checklist
                {formData.closingChecklist.items.filter(i => i.completed).length > 0 && (
                  <span className="ml-2 bg-indigo-800 px-2 py-0.5 rounded text-xs">
                    {formData.closingChecklist.items.filter(i => i.completed).length}/{formData.closingChecklist.items.length}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Opening Balance */}
        <OpeningBalanceForm
          values={formData.opening}
          onChange={(opening) => setFormData({ ...formData, opening })}
          isLocked={openingLocked}
        />

        {/* Lock Opening Button */}
        <div className="bg-white rounded-lg shadow-md p-6">
          {!openingLocked ? (
            <div>
              <button
                type="button"
                onClick={handleLockOpening}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-md transition-colors flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                </svg>
                Lock Opening Balances
              </button>
              <p className="text-sm text-gray-600 mt-2 text-center">
                Lock opening balances to enable expenses and closing sections
              </p>
            </div>
          ) : (
            <div>
              <button
                type="button"
                onClick={handleUnlockOpening}
                className="w-full bg-yellow-600 hover:bg-yellow-700 text-white font-semibold py-3 px-6 rounded-md transition-colors flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10 2a5 5 0 00-5 5v2a2 2 0 00-2 2v5a2 2 0 002 2h10a2 2 0 002-2v-5a2 2 0 00-2-2H7V7a3 3 0 015.905-.75 1 1 0 001.937-.5A5.002 5.002 0 0010 2z" />
                </svg>
                Unlock Opening Balances
              </button>
              <p className="text-sm text-gray-600 mt-2 text-center">
                Justification required to unlock
              </p>
            </div>
          )}
        </div>

        {/* Expenses */}
        {!openingLocked && (
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-md">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-yellow-700">
                  Please lock opening balances before entering expenses and closing data.
                </p>
              </div>
            </div>
          </div>
        )}
        <ExpensesForm
          expenses={formData.expenses}
          onChange={(expenses) => setFormData({ ...formData, expenses })}
          isLocked={!openingLocked}
        />

        {/* Closing (includes replenishment) */}
        <ClosingForm
          values={formData.closing}
          onChange={(closing) => setFormData({ ...formData, closing })}
          openingCash={formData.opening.cash}
          openingPetty={formData.opening.petty}
          openingChangeFund={formData.opening.changeFund}
          expenses={formData.expenses}
          replenishment={formData.replenishment}
          onReplenishmentChange={(replenishment) => setFormData({ ...formData, replenishment })}
          isLocked={!openingLocked}
        />

        {/* Calculated Results */}
        <CalculatedResults
          opening={formData.opening}
          closing={formData.closing}
          expenses={formData.expenses}
          replenishment={formData.replenishment}
        />

        {/* Submit Buttons */}
        <div className="flex gap-4">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Saving...' : id ? 'Update Log Entry' : 'Save Log Entry'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/logs')}
            className="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-semibold py-3 px-6 rounded-md transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>

      {/* Opening Checklist Modal */}
      <ChecklistModal
        isOpen={showOpeningChecklist}
        onClose={() => setShowOpeningChecklist(false)}
        type="opening"
        checklist={formData.openingChecklist}
        onChange={handleOpeningChecklistChange}
      />

      {/* Closing Checklist Modal */}
      <ChecklistModal
        isOpen={showClosingChecklist}
        onClose={() => setShowClosingChecklist(false)}
        type="closing"
        checklist={formData.closingChecklist}
        onChange={handleClosingChecklistChange}
      />

      {/* Unlock Justification Modal */}
      <UnlockJustificationModal
        isOpen={showUnlockModal}
        onClose={() => setShowUnlockModal(false)}
        onConfirm={handleConfirmUnlock}
        isLoading={loading}
      />

      {/* Confirmation Modal */}
      {confirmData && (
        <ConfirmationModal
          isOpen={showConfirmModal}
          onClose={() => setShowConfirmModal(false)}
          onConfirm={handleConfirmSave}
          data={confirmData}
          isLoading={loading}
        />
      )}
    </div>
  );
};

export default LogEntry;
