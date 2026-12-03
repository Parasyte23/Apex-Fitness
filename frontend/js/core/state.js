// Master Members Database
export let membersDatabase = [
  {
    id: 'APEX-IN-8801',
    name: 'Alex Johnson',
    phone: '+91 98200 12345',
    email: 'member@apex.com',
    password: 'member123',
    plan: 'Pro Fitness Plan (₹2,499/mo)',
    monthlyRate: 2499,
    dueDate: '31 Aug 2026',
    expiryDate: '2026-08-31',
    daysRemaining: 27,
    status: 'PAID',
    amountDue: 0.00,
    lateFee: 0.00,
    badgeClass: 'badge-paid',
    todayWorkout: 'Bench Press 80kg (4x10), Incline Dumbbell Press 30kg, Cable Flyes 20kg, 5km Treadmill Run (30 min)',
    barcodeOverride: false
  },
  {
    id: 'APEX-IN-8802',
    name: 'Sarah Jenkins',
    phone: '+91 98200 67890',
    email: 'sarah@example.com',
    password: 'pass123',
    plan: 'Basic Pass (₹1,499/mo)',
    monthlyRate: 1499,
    dueDate: '05 Aug 2026',
    expiryDate: '2026-08-05',
    daysRemaining: 1,
    status: 'DUE SOON (Grace Period)',
    amountDue: 1499.00,
    lateFee: 0.00,
    badgeClass: 'badge-duesoon',
    todayWorkout: 'Vinyasa Yoga Flow (45 min), Core Planks, Hamstring & Mobility Stretching',
    barcodeOverride: false
  },
  {
    id: 'APEX-IN-8803',
    name: 'Marcus Vance',
    phone: '+91 98200 11223',
    email: 'marcus@example.com',
    password: 'pass123',
    plan: 'Pro Fitness Plan (₹2,499/mo)',
    monthlyRate: 2499,
    dueDate: '01 Aug 2026',
    expiryDate: '2026-08-01',
    daysRemaining: -3,
    status: 'OVERDUE (Recharge Required)',
    amountDue: 2799.00,
    lateFee: 300.00,
    badgeClass: 'badge-overdue',
    todayWorkout: 'Barbell Squats 120kg (5x5), Romanian Deadlifts 100kg, Leg Extension Machine 60kg',
    barcodeOverride: false
  },
  {
    id: 'APEX-IN-8804',
    name: 'Priya Sharma',
    phone: '+91 98765 43210',
    email: 'priya@example.com',
    password: 'pass123',
    plan: 'VIP Performance Plan (₹3,999/mo)',
    monthlyRate: 3999,
    dueDate: '15 Sep 2026',
    expiryDate: '2026-09-15',
    daysRemaining: 42,
    status: 'PAID',
    amountDue: 0.00,
    lateFee: 0.00,
    badgeClass: 'badge-paid',
    todayWorkout: 'Apex HIIT Cardio Session 45 min, Kettlebell Swings, Infrared Sauna Detox (20 min)',
    barcodeOverride: false
  }
];

export const revenueAnalyticsData = {
  monthly: {
    title: 'August 2026 Earnings',
    total: 412500,
    activeSubs: 345000,
    setupFees: 42500,
    pending: 2799,
    rows: [
      { period: 'August 2026 (Current Month)', subsCount: 138, subsTotal: 345000, setupTotal: 42500, lateFeesTotal: 25000, total: 412500 },
      { period: 'July 2026 (Previous Month)', subsCount: 125, subsTotal: 312500, setupTotal: 35000, lateFeesTotal: 18000, total: 365500 },
      { period: 'June 2026', subsCount: 118, subsTotal: 295000, setupTotal: 28000, lateFeesTotal: 15000, total: 338000 }
    ]
  },
  quarterly: {
    title: 'Q3 2026 (July - September)',
    total: 1285000,
    activeSubs: 1080000,
    setupFees: 145000,
    pending: 12500,
    rows: [
      { period: 'Q3 2026 (Jul - Sep)', subsCount: 432, subsTotal: 1080000, setupTotal: 145000, lateFeesTotal: 60000, total: 1285000 },
      { period: 'Q2 2026 (Apr - Jun)', subsCount: 385, subsTotal: 962500, setupTotal: 120000, lateFeesTotal: 48000, total: 1130500 },
      { period: 'Q1 2026 (Jan - Mar)', subsCount: 340, subsTotal: 850000, setupTotal: 105000, lateFeesTotal: 42000, total: 997000 }
    ]
  },
  halfyear: {
    title: 'H2 2026 (July - December)',
    total: 2405000,
    activeSubs: 2015000,
    setupFees: 270000,
    pending: 24000,
    rows: [
      { period: 'H2 2026 (Jul - Dec Projected)', subsCount: 810, subsTotal: 2015000, setupTotal: 270000, lateFeesTotal: 120000, total: 2405000 },
      { period: 'H1 2026 (Jan - Jun)', subsCount: 725, subsTotal: 1812500, setupTotal: 225000, lateFeesTotal: 90000, total: 2127500 }
    ]
  },
  fullyear: {
    title: 'Full Year 2026 Annual Earnings',
    total: 4850000,
    activeSubs: 4050000,
    setupFees: 580000,
    pending: 35000,
    rows: [
      { period: 'Annual 2026 (Full Year)', subsCount: 1620, subsTotal: 4050000, setupTotal: 580000, lateFeesTotal: 220000, total: 4850000 },
      { period: 'Annual 2025 (Previous Year)', subsCount: 1240, subsTotal: 3100000, setupTotal: 420000, lateFeesTotal: 180000, total: 3700000 }
    ]
  }
};

export let currentIdCardMember = null;

export function setCurrentIdCardMember(member) {
    currentIdCardMember = member;
}