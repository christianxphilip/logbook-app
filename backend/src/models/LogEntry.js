import mongoose from 'mongoose';

const inventoryItemCountSchema = new mongoose.Schema({
  item: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'InventoryItem',
    required: true
  },
  itemName: { // Cache name in case item is deleted or renamed
    type: String,
    required: true
  },
  unit: { // Cache unit
    type: String,
    required: true
  },
  count: {
    type: Number,
    required: true,
    default: 0
  }
});

const expenseSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Expense name is required']
  },
  amount: {
    type: Number,
    required: [true, 'Expense amount is required'],
    min: [0, 'Amount cannot be negative']
  },
  deductedFrom: {
    type: String,
    required: [true, 'Deducted from field is required'],
    enum: ['cashRegister', 'petty', 'changeFund', 'remittance']
  },
  remittanceDate: {
    type: Date
  },
  remarks: {
    type: String,
    default: ''
  }
});

const checklistItemSchema = new mongoose.Schema({
  task: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['bar', 'kitchen', 'shared'],
    default: 'shared'
  },
  completed: {
    type: Boolean,
    default: false
  },
  completedAt: {
    type: Date
  }
});

const logEntrySchema = new mongoose.Schema({
  date: {
    type: Date,
    required: [true, 'Date is required'],
    default: Date.now
  },
  opening: {
    staff: {
      type: String,
      default: '',
      trim: true
    },
    cash: {
      type: Number,
      required: [true, 'Opening cash is required'],
      default: 0
    },
    petty: {
      type: Number,
      required: [true, 'Opening petty is required'],
      default: 0
    },
    changeFund: {
      type: Number,
      required: [true, 'Opening change fund is required'],
      default: 0
    },
    inventory: [inventoryItemCountSchema]
  },
  replenishment: {
    petty: {
      type: Number,
      default: 0
    },
    changeFund: {
      type: Number,
      default: 0
    }
  },
  closing: {
    staff: {
      type: String,
      default: '',
      trim: true
    },
    onPos: {
      cash: {
        type: Number,
        default: 0
      },
      gcash: {
        type: Number,
        default: 0
      },
      grab: {
        type: Number,
        default: 0
      }
    },
    onHand: {
      cash: {
        type: Number,
        default: 0
      },
      gcash: {
        type: Number,
        default: 0
      },
      grab: {
        type: Number,
        default: 0
      }
    },
    petty: {
      type: Number,
      default: 0
    },
    changeFund: {
      type: Number,
      default: 0
    },
    inventory: [inventoryItemCountSchema],
    calculated: {
      onPosGross: {
        type: Number,
        default: 0
      },
      onPosNet: {
        type: Number,
        default: 0
      },
      onHandGross: {
        type: Number,
        default: 0
      },
      onHandNet: {
        type: Number,
        default: 0
      },
      discrepancy: {
        type: Number,
        default: 0
      },
      discrepancyCash: {
        type: Number,
        default: 0
      },
      discrepancyGcash: {
        type: Number,
        default: 0
      },
      remittanceCash: {
        type: Number,
        default: 0
      },
      remittanceGcash: {
        type: Number,
        default: 0
      },
      totalExpensesCashRegister: {
        type: Number,
        default: 0
      }
    }
  },
  expenses: [expenseSchema],
  openingChecklist: {
    items: [checklistItemSchema],
    turnover: {
      type: String,
      default: '',
      trim: true
    },
    justification: {
      type: String,
      default: '',
      trim: true
    },
    completedAt: {
      type: Date
    }
  },
  closingChecklist: {
    items: [checklistItemSchema],
    turnover: {
      type: String,
      default: '',
      trim: true
    },
    justification: {
      type: String,
      default: '',
      trim: true
    },
    completedAt: {
      type: Date
    }
  },
  remittanceReceipt: {
    receivedAt: {
      type: Date
    },
    receivedBy: {
      type: String,
      trim: true,
      default: ''
    },
    staff: {
      type: String,
      trim: true,
      default: ''
    }
  },
  openingLocked: {
    type: Boolean,
    default: false
  },
  openingLockedAt: {
    type: Date
  },
  openingLockedBy: {
    type: String,
    trim: true,
    default: ''
  },
  unlockJustification: {
    type: String,
    trim: true,
    default: ''
  },
  unlockedAt: {
    type: Date
  },
  unlockedBy: {
    type: String,
    trim: true,
    default: ''
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false
  },
  isEmailed: {
    type: Boolean,
    default: false
  },
  emailError: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

// Index for faster date queries
logEntrySchema.index({ date: -1 });
logEntrySchema.index({ createdBy: 1 });

const LogEntry = mongoose.model('LogEntry', logEntrySchema);

export default LogEntry;

