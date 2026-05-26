import express from 'express';
import { body, validationResult } from 'express-validator';
import LogEntry from '../models/LogEntry.js';
import { protect } from '../middleware/auth.js';
import { calculateLogEntry, validateLogEntry } from '../services/calculationService.js';
import { sendLogReportEmail } from '../services/emailService.js';
import { generateLogReportHtml } from '../services/reportService.js';

const router = express.Router();

// Note: Auth middleware NOT applied - logs are public
// Only dashboard requires authentication

/**
 * @route   GET /api/logs
 * @desc    Get all log entries (with pagination and filters)
 * @access  Private
 */
router.get('/', async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    // Build query filters - no user filter since logs are public
    const query = {};

    // Date range filter
    if (req.query.startDate || req.query.endDate) {
      query.date = {};
      if (req.query.startDate) {
        query.date.$gte = new Date(req.query.startDate);
      }
      if (req.query.endDate) {
        query.date.$lte = new Date(req.query.endDate);
      }
    }

    // Get total count
    const total = await LogEntry.countDocuments(query);

    // Get logs
    const logs = await LogEntry.find(query)
      .sort({ date: -1 })
      .skip(skip)
      .limit(limit);

    console.log('=== BACKEND: Fetching Logs ===');
    if (logs.length > 0) {
      console.log('Latest log date:', logs[0].date);
      console.log('Latest log closingChecklist:', logs[0].closingChecklist);
      console.log('Latest log turnover:', logs[0].closingChecklist?.turnover);
      console.log('Latest log remarks:', logs[0].closingChecklist?.remarks);
    }

    res.json({
      success: true,
      data: {
        logs,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Error fetching logs:', error);
    next(error);
  }
});

/**
 * @route   GET /api/logs/:id
 * @desc    Get single log entry
 * @access  Private
 */
router.get('/:id', async (req, res, next) => {
  try {
    const log = await LogEntry.findById(req.params.id);

    if (!log) {
      return res.status(404).json({
        success: false,
        message: 'Log entry not found'
      });
    }

    res.json({
      success: true,
      data: log
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Helper to process unsent emails
 */
const processEmailQueue = async () => {
  try {
    const unsentLogs = await LogEntry.find({ isEmailed: false }).sort({ date: 1 });
    if (unsentLogs.length === 0) return;

    console.log(`[Email Queue] Found ${unsentLogs.length} unsent logs. Processing...`);

    for (const log of unsentLogs) {
      const html = generateLogReportHtml(log);
      const emailResult = await sendLogReportEmail({
        logDate: new Date(log.date).toLocaleDateString(),
        html
      });

      if (emailResult.success) {
        log.isEmailed = true;
        log.emailError = '';
        await log.save();
      } else {
        log.emailError = emailResult.error || 'Unknown error';
        await log.save();
        // Stop processing if it's likely a connection issue
        if (emailResult.error?.includes('ECONNREFUSED') || emailResult.error?.includes('ETIMEDOUT')) {
          break;
        }
      }
    }
  } catch (error) {
    console.error('[Email Queue] Error processing queue:', error);
  }
};

/**
 * @route   POST /api/logs
 * @desc    Create a new log entry
 * @access  Private
 */
router.post(
  '/',
  [
    body('date').notEmpty().withMessage('Date is required'),
    body('opening.cash').isNumeric().withMessage('Opening cash must be a number'),
    body('opening.petty').isNumeric().withMessage('Opening petty must be a number'),
    body('opening.changeFund')
      .isNumeric()
      .withMessage('Opening change fund must be a number')
    ,
    body('closing.petty')
      .isNumeric()
      .withMessage('Closing petty must be a number'),
    body('closing.changeFund')
      .isNumeric()
      .withMessage('Closing change fund must be a number')
  ],
  async (req, res, next) => {
    try {
      console.log('=== BACKEND: Creating Log ===');
      console.log('Request body closingChecklist:', req.body.closingChecklist);
      console.log('Turnover:', req.body.closingChecklist?.turnover);

      // Validate request
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: errors.array()[0].msg
        });
      }

      // Validate log entry data
      const validation = validateLogEntry(req.body);
      if (!validation.valid) {
        return res.status(400).json({
          success: false,
          message: validation.errors.join(', ')
        });
      }

      // Calculate all values
      const calculated = calculateLogEntry(req.body);

      // Create log entry (no user association needed)
      const logData = {
        ...req.body,
        closing: {
          ...req.body.closing,
          calculated
        }
      };

      console.log('LogData being saved:', JSON.stringify(logData.closingChecklist, null, 2));

      const log = await LogEntry.create(logData);

      // Attempt to send email report asynchronously
      const sendEmail = async () => {
        const html = generateLogReportHtml(log);
        const emailResult = await sendLogReportEmail({
          logDate: new Date(log.date).toLocaleDateString(),
          html
        });

        if (emailResult.success) {
          log.isEmailed = true;
          await log.save();
        } else {
          log.emailError = emailResult.error || 'Unknown error';
          await log.save();
        }

        // Also check for other unsent logs
        await processEmailQueue();
      };

      // Run email process without awaiting to not block response
      sendEmail().catch(err => console.error('[Email] Background process error:', err));

      res.status(201).json({
        success: true,
        data: log
      });
    } catch (error) {
      console.error('Error creating log:', error);
      next(error);
    }
  }
);

/**
 * @route   PUT /api/logs/:id
 * @desc    Update a log entry
 * @access  Private
 */
router.put('/:id', async (req, res, next) => {
  try {
    let log = await LogEntry.findById(req.params.id);

    if (!log) {
      return res.status(404).json({
        success: false,
        message: 'Log entry not found'
      });
    }

    // Prevent changes to opening fields when locked
    if (log.openingLocked && req.body.opening) {
      // Remove opening fields from update
      const { opening, ...rest } = req.body;
      req.body = rest;
    }

    // Validate log entry data
    const validation = validateLogEntry(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.errors.join(', ')
      });
    }

    // Recalculate values
    const calculated = calculateLogEntry(req.body);

    // Update log entry
    const updateData = {
      ...req.body,
      closing: {
        ...req.body.closing,
        calculated
      }
    };

    log = await LogEntry.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true
    });

    // Attempt to send email report asynchronously
    const sendEmail = async () => {
      const html = generateLogReportHtml(log);
      const emailResult = await sendLogReportEmail({
        logDate: new Date(log.date).toLocaleDateString(),
        html
      });

      if (emailResult.success) {
        log.isEmailed = true;
        await log.save();
      } else {
        log.emailError = emailResult.error || 'Unknown error';
        await log.save();
      }

      // Also check for other unsent logs
      await processEmailQueue();
    };

    // Run email process without awaiting to not block response
    sendEmail().catch(err => console.error('[Email] Background process error:', err));

    res.json({
      success: true,
      data: log
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   DELETE /api/logs/:id
 * @desc    Delete a log entry
 * @access  Private
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const log = await LogEntry.findById(req.params.id);

    if (!log) {
      return res.status(404).json({
        success: false,
        message: 'Log entry not found'
      });
    }

    await LogEntry.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Log entry deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   PUT /api/logs/:id/opening/lock
 * @desc    Lock opening balances
 * @access  Public (can be locked by anyone)
 */
router.put('/:id/opening/lock', async (req, res, next) => {
  try {
    const log = await LogEntry.findById(req.params.id);

    if (!log) {
      return res.status(404).json({
        success: false,
        message: 'Log entry not found'
      });
    }

    log.openingLocked = true;
    log.openingLockedAt = new Date();
    log.openingLockedBy = req.body.lockedBy || 'staff';

    await log.save();

    res.json({
      success: true,
      data: log
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   PUT /api/logs/:id/opening/unlock
 * @desc    Unlock opening balances - requires justification
 * @access  Public (justification required)
 */
router.put('/:id/opening/unlock', async (req, res, next) => {
  try {
    const { justification, unlockedBy } = req.body;

    console.log('=== UNLOCK REQUEST ===');
    console.log('Log ID:', req.params.id);
    console.log('Justification:', justification);
    console.log('Unlocked By:', unlockedBy);

    if (!justification || justification.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Justification is required to unlock opening balances'
      });
    }

    const log = await LogEntry.findById(req.params.id);

    if (!log) {
      return res.status(404).json({
        success: false,
        message: 'Log entry not found'
      });
    }

    log.openingLocked = false;
    log.openingLockedAt = null;
    log.openingLockedBy = '';
    log.unlockJustification = justification.trim();
    log.unlockedAt = new Date();
    log.unlockedBy = unlockedBy || req.user?.username || 'staff';

    console.log('Saving unlock data:');
    console.log('- unlockJustification:', log.unlockJustification);
    console.log('- unlockedAt:', log.unlockedAt);
    console.log('- unlockedBy:', log.unlockedBy);

    await log.save();

    // Verify it was saved
    const savedLog = await LogEntry.findById(req.params.id);
    console.log('After save - unlockJustification:', savedLog.unlockJustification);
    console.log('After save - unlockedAt:', savedLog.unlockedAt);
    console.log('After save - unlockedBy:', savedLog.unlockedBy);

    res.json({
      success: true,
      data: log
    });
  } catch (error) {
    console.error('Error unlocking:', error);
    next(error);
  }
});

export default router;

/**
 * @route   PUT /api/logs/:id/remittance/acknowledge
 * @desc    Mark remittance as received (admin)
 * @access  Private
 */
router.put('/:id/remittance/acknowledge', protect, async (req, res, next) => {
  try {
    const { receivedAt, receivedBy, staff } = req.body || {};
    const log = await LogEntry.findById(req.params.id);
    if (!log) {
      return res.status(404).json({
        success: false,
        message: 'Log entry not found'
      });
    }

    log.remittanceReceipt = {
      receivedAt: receivedAt ? new Date(receivedAt) : new Date(),
      receivedBy: receivedBy || (req.user?.username || 'admin'),
      staff: staff || ''
    };

    await log.save();

    res.json({
      success: true,
      data: log
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   PUT /api/logs/remittance/acknowledge-bulk
 * @desc    Mark remittance as received for multiple logs (admin)
 * @access  Private
 */
router.put('/remittance/acknowledge-bulk', protect, async (req, res, next) => {
  try {
    const { ids, receivedAt, receivedBy, staff } = req.body || {};
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No log IDs provided'
      });
    }

    const update = {
      remittanceReceipt: {
        receivedAt: receivedAt ? new Date(receivedAt) : new Date(),
        receivedBy: receivedBy || (req.user?.username || 'admin'),
        staff: staff || ''
      }
    };

    const result = await LogEntry.updateMany(
      { _id: { $in: ids } },
      { $set: update }
    );

    res.json({
      success: true,
      data: { matched: result.matchedCount ?? result.n, modified: result.modifiedCount ?? result.nModified }
    });
  } catch (error) {
    next(error);
  }
});

