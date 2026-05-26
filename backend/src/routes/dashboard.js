import express from 'express';
import LogEntry from '../models/LogEntry.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Apply auth middleware
router.use(protect);

/**
 * @route   GET /api/dashboard/stats
 * @desc    Get dashboard statistics
 * @access  Private
 */
router.get('/stats', async (req, res, next) => {
  try {
    // Get date range (default to last 30 days)
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 30);

    // Get all logs in date range (no user filter)
    const logs = await LogEntry.find({
      date: {
        $gte: startDate,
        $lte: endDate
      }
    }).sort({ date: -1 });

    // Calculate statistics
    const stats = {
      totalLogs: logs.length,
      totalDiscrepancy: 0,
      totalRemittanceCash: 0,
      totalRemittanceGcash: 0,
      totalExpenses: 0,
      averageDiscrepancy: 0,
      positiveDiscrepancies: 0,
      negativeDiscrepancies: 0,
      recentLogs: [],
      discrepancyTrend: []
    };

    if (logs.length > 0) {
      // Calculate totals
      logs.forEach((log) => {
        const calc = log.closing.calculated;
        stats.totalDiscrepancy += calc.discrepancy || 0;
        stats.totalRemittanceCash += calc.remittanceCash || 0;
        stats.totalRemittanceGcash += calc.remittanceGcash || 0;
        stats.totalExpenses += calc.totalExpensesCashRegister || 0;

        if (calc.discrepancy > 0) {
          stats.positiveDiscrepancies++;
        } else if (calc.discrepancy < 0) {
          stats.negativeDiscrepancies++;
        }
      });

      // Calculate average
      stats.averageDiscrepancy = stats.totalDiscrepancy / logs.length;

      // Round values
      stats.totalDiscrepancy = Math.round(stats.totalDiscrepancy * 100) / 100;
      stats.totalRemittanceCash = Math.round(stats.totalRemittanceCash * 100) / 100;
      stats.totalRemittanceGcash = Math.round(stats.totalRemittanceGcash * 100) / 100;
      stats.totalExpenses = Math.round(stats.totalExpenses * 100) / 100;
      stats.averageDiscrepancy = Math.round(stats.averageDiscrepancy * 100) / 100;

      // Get recent logs (last 5)
      stats.recentLogs = logs.slice(0, 5).map((log) => ({
        _id: log._id,
        date: log.date,
        discrepancy: log.closing.calculated.discrepancy,
        onPosGross: log.closing.calculated.onPosGross,
        onHandGross: log.closing.calculated.onHandGross
      }));

      // Discrepancy trend (last 7 days)
      stats.discrepancyTrend = logs.slice(0, 7).reverse().map((log) => ({
        date: log.date,
        discrepancy: log.closing.calculated.discrepancy
      }));

      // Get recent expenses (from last 10 logs, sorted by date)
      const recentExpenses = [];
      logs.slice(0, 10).forEach((log) => {
        if (log.expenses && log.expenses.length > 0) {
          log.expenses.forEach((expense) => {
            recentExpenses.push({
              _id: expense._id || `${log._id}_${expense.name}`,
              logId: log._id,
              date: log.date,
              name: expense.name,
              amount: expense.amount,
              deductedFrom: expense.deductedFrom,
              remarks: expense.remarks || ''
            });
          });
        }
      });
      
      // Sort by date (most recent first), then by amount (largest first)
      recentExpenses.sort((a, b) => {
        const dateDiff = new Date(b.date) - new Date(a.date);
        if (dateDiff !== 0) return dateDiff;
        return b.amount - a.amount;
      });

      // Limit to 20 most recent expenses
      stats.recentExpenses = recentExpenses.slice(0, 20);
    } else {
      stats.recentExpenses = [];
    }

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/dashboard/summary
 * @desc    Get summary for a specific date range
 * @access  Private
 */
router.get('/summary', async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'Start date and end date are required'
      });
    }

    const logs = await LogEntry.find({
      date: {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      }
    }).sort({ date: 1 });

    // Calculate summary
    const summary = {
      totalEntries: logs.length,
      totalSales: 0,
      totalExpenses: 0,
      totalDiscrepancy: 0,
      byDay: []
    };

    logs.forEach((log) => {
      const calc = log.closing.calculated;
      summary.totalSales += calc.onPosGross || 0;
      summary.totalExpenses += calc.totalExpensesCashRegister || 0;
      summary.totalDiscrepancy += calc.discrepancy || 0;

      summary.byDay.push({
        date: log.date,
        sales: calc.onPosGross,
        expenses: calc.totalExpensesCashRegister,
        discrepancy: calc.discrepancy
      });
    });

    // Round values
    summary.totalSales = Math.round(summary.totalSales * 100) / 100;
    summary.totalExpenses = Math.round(summary.totalExpenses * 100) / 100;
    summary.totalDiscrepancy = Math.round(summary.totalDiscrepancy * 100) / 100;

    res.json({
      success: true,
      data: summary
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/dashboard/justifications
 * @desc    Get all justifications (unlock and checklist) for admin review
 * @access  Private
 */
router.get('/justifications', async (req, res, next) => {
  try {
    // Get all logs that might have justifications - we'll filter in code
    const logs = await LogEntry.find({
      $or: [
        { unlockedAt: { $exists: true, $ne: null } },
        { unlockJustification: { $exists: true } },
        { 'openingChecklist.justification': { $exists: true } },
        { 'closingChecklist.justification': { $exists: true } }
      ]
    })
      .sort({ date: -1 })
      .select('date opening.staff closing.staff unlockJustification unlockedAt unlockedBy openingChecklist.justification closingChecklist.justification openingLocked');

    console.log('=== FETCHING JUSTIFICATIONS ===');
    console.log('Total logs found:', logs.length);

    const justifications = [];

    logs.forEach((log) => {
      // Unlock justifications - check if unlockedAt exists or unlockJustification exists and is not empty
      const hasUnlockJustification = log.unlockJustification && log.unlockJustification.trim() !== '';
      const hasUnlockedAt = log.unlockedAt && log.unlockedAt !== null;
      
      console.log(`Log ${log._id}:`);
      console.log('  - unlockJustification:', log.unlockJustification);
      console.log('  - unlockedAt:', log.unlockedAt);
      console.log('  - hasUnlockJustification:', hasUnlockJustification);
      console.log('  - hasUnlockedAt:', hasUnlockedAt);
      
      if (hasUnlockedAt || hasUnlockJustification) {
        console.log('  -> Adding unlock justification');
        justifications.push({
          id: `${log._id}_unlock`,
          logId: log._id,
          date: log.date,
          type: 'unlock',
          staff: log.opening.staff || 'N/A',
          justification: log.unlockJustification || 'No justification provided',
          timestamp: log.unlockedAt,
          performedBy: log.unlockedBy || 'N/A',
          openingLocked: log.openingLocked
        });
      }

      // Opening checklist justifications
      if (log.openingChecklist?.justification && log.openingChecklist.justification.trim() !== '') {
        justifications.push({
          id: `${log._id}_opening_checklist`,
          logId: log._id,
          date: log.date,
          type: 'opening_checklist',
          staff: log.opening.staff || 'N/A',
          justification: log.openingChecklist.justification,
          timestamp: log.openingChecklist.completedAt,
          performedBy: log.opening.staff || 'N/A'
        });
      }

      // Closing checklist justifications
      if (log.closingChecklist?.justification && log.closingChecklist.justification.trim() !== '') {
        justifications.push({
          id: `${log._id}_closing_checklist`,
          logId: log._id,
          date: log.date,
          type: 'closing_checklist',
          staff: log.closing.staff || 'N/A',
          justification: log.closingChecklist.justification,
          timestamp: log.closingChecklist.completedAt,
          performedBy: log.closing.staff || 'N/A'
        });
      }
    });

    // Sort by date (most recent first)
    justifications.sort((a, b) => new Date(b.date) - new Date(a.date));

    console.log('=== JUSTIFICATIONS SUMMARY ===');
    console.log('Total justifications:', justifications.length);
    console.log('Unlock justifications:', justifications.filter(j => j.type === 'unlock').length);
    console.log('Opening checklist:', justifications.filter(j => j.type === 'opening_checklist').length);
    console.log('Closing checklist:', justifications.filter(j => j.type === 'closing_checklist').length);

    res.json({
      success: true,
      data: justifications
    });
  } catch (error) {
    next(error);
  }
});

export default router;

