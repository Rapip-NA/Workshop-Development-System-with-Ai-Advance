const db = require('../config/database');

class ReportRepository {
  async getSummary() {
    // Total SPP Payments (Overall and Current Month)
    const [incomeRows] = await db.execute(`
      SELECT 
        COALESCE(SUM(amount), 0) as total_income,
        COALESCE(SUM(CASE WHEN DATE_FORMAT(paid_at, '%Y-%m') = DATE_FORMAT(CURDATE(), '%Y-%m') THEN amount ELSE 0 END), 0) as current_month_income,
        COUNT(*) as total_payments_count
      FROM payments
    `);

    // Total Expenses (Overall and Current Month)
    const [expenseRows] = await db.execute(`
      SELECT 
        COALESCE(SUM(amount), 0) as total_expenses,
        COALESCE(SUM(CASE WHEN DATE_FORMAT(expense_date, '%Y-%m') = DATE_FORMAT(CURDATE(), '%Y-%m') THEN amount ELSE 0 END), 0) as current_month_expenses,
        COUNT(*) as total_expenses_count
      FROM expenses
    `);

    // SPP Bills Status Summary (Paid, Unpaid, Partial)
    const [billStatusRows] = await db.execute(`
      SELECT 
        COUNT(CASE WHEN status = 'paid' THEN 1 END) as paid_bills_count,
        COUNT(CASE WHEN status = 'unpaid' THEN 1 END) as unpaid_bills_count,
        COUNT(CASE WHEN status = 'partial' THEN 1 END) as partial_bills_count,
        COUNT(CASE WHEN status != 'paid' AND due_date < CURDATE() THEN 1 END) as overdue_bills_count,
        COALESCE(SUM(amount), 0) as total_billed_amount
      FROM spp_bills
    `);

    // Total Remaining SPP Arrears
    const [arrearsRows] = await db.execute(`
      SELECT 
        COALESCE(SUM(b.amount - COALESCE(p.paid_amount, 0)), 0) as total_arrears_amount
      FROM spp_bills b
      LEFT JOIN (
        SELECT spp_bill_id, SUM(amount) as paid_amount
        FROM payments
        GROUP BY spp_bill_id
      ) p ON b.id = p.spp_bill_id
      WHERE b.status != 'paid'
    `);

    // Payment Methods Breakdown
    const [methodRows] = await db.execute(`
      SELECT 
        method, 
        COUNT(*) as count, 
        COALESCE(SUM(amount), 0) as total_amount
      FROM payments
      GROUP BY method
    `);

    // Recent 5 Payments
    const [recentPayments] = await db.execute(`
      SELECT 
        p.id, p.payment_number, p.amount, p.paid_at, p.method,
        s.name as student_name, s.class as student_class
      FROM payments p
      JOIN students s ON p.student_id = s.id
      ORDER BY p.paid_at DESC
      LIMIT 5
    `);

    // Recent 5 Expenses
    const [recentExpenses] = await db.execute(`
      SELECT 
        e.id, e.category, e.description, e.amount, e.expense_date, e.receipt_number
      FROM expenses e
      ORDER BY e.expense_date DESC, e.id DESC
      LIMIT 5
    `);

    const totalIncome = Number(incomeRows[0].total_income);
    const totalExpense = Number(expenseRows[0].total_expenses);
    const netBalance = totalIncome - totalExpense;

    return {
      cash_flow: {
        total_income: totalIncome,
        total_expenses: totalExpense,
        net_balance: netBalance,
        current_month_income: Number(incomeRows[0].current_month_income),
        current_month_expenses: Number(expenseRows[0].current_month_expenses),
        current_month_net: Number(incomeRows[0].current_month_income) - Number(expenseRows[0].current_month_expenses)
      },
      spp_statistics: {
        total_billed: Number(billStatusRows[0].total_billed_amount),
        total_arrears: Number(arrearsRows[0].total_arrears_amount),
        paid_bills: Number(billStatusRows[0].paid_bills_count),
        unpaid_bills: Number(billStatusRows[0].unpaid_bills_count),
        partial_bills: Number(billStatusRows[0].partial_bills_count),
        overdue_bills: Number(billStatusRows[0].overdue_bills_count)
      },
      payment_methods: methodRows,
      recent_payments: recentPayments,
      recent_expenses: recentExpenses
    };
  }

  async getIncomeReport({ start_date, end_date, group_by = 'month' }) {
    let dateFormat = '%Y-%m';
    if (group_by === 'day') dateFormat = '%Y-%m-%d';
    if (group_by === 'year') dateFormat = '%Y';

    let sql = `
      SELECT 
        DATE_FORMAT(paid_at, '${dateFormat}') as period,
        COUNT(*) as total_transactions,
        COALESCE(SUM(amount), 0) as total_amount
      FROM payments
      WHERE 1=1
    `;
    const params = [];

    if (start_date) {
      sql += ` AND DATE(paid_at) >= ?`;
      params.push(start_date);
    }
    if (end_date) {
      sql += ` AND DATE(paid_at) <= ?`;
      params.push(end_date);
    }

    sql += ` GROUP BY period ORDER BY period ASC`;
    const [rows] = await db.execute(sql, params);
    return rows;
  }

  async getExpenseReport({ start_date, end_date, group_by = 'category' }) {
    let sql = '';
    const params = [];

    if (group_by === 'category') {
      sql = `
        SELECT 
          category,
          COUNT(*) as total_transactions,
          COALESCE(SUM(amount), 0) as total_amount
        FROM expenses
        WHERE 1=1
      `;
    } else {
      sql = `
        SELECT 
          DATE_FORMAT(expense_date, '%Y-%m') as period,
          COUNT(*) as total_transactions,
          COALESCE(SUM(amount), 0) as total_amount
        FROM expenses
        WHERE 1=1
      `;
    }

    if (start_date) {
      sql += ` AND expense_date >= ?`;
      params.push(start_date);
    }
    if (end_date) {
      sql += ` AND expense_date <= ?`;
      params.push(end_date);
    }

    if (group_by === 'category') {
      sql += ` GROUP BY category ORDER BY total_amount DESC`;
    } else {
      sql += ` GROUP BY period ORDER BY period ASC`;
    }

    const [rows] = await db.execute(sql, params);
    return rows;
  }

  async getArrearsList({ class: className, is_overdue_only = false }) {
    let sql = `
      SELECT 
        s.id as student_id,
        s.nis,
        s.name as student_name,
        s.class as student_class,
        s.phone as student_phone,
        b.id as spp_bill_id,
        b.billing_month,
        b.due_date,
        b.status,
        b.amount as bill_amount,
        COALESCE(p.paid_amount, 0) as paid_amount,
        (b.amount - COALESCE(p.paid_amount, 0)) as remaining_amount,
        CASE WHEN b.due_date < CURDATE() THEN 1 ELSE 0 END as is_overdue
      FROM spp_bills b
      JOIN students s ON b.student_id = s.id
      LEFT JOIN (
        SELECT spp_bill_id, SUM(amount) as paid_amount
        FROM payments
        GROUP BY spp_bill_id
      ) p ON b.id = p.spp_bill_id
      WHERE b.status != 'paid' AND s.is_active = 1
    `;
    const params = [];

    if (className) {
      sql += ` AND s.class = ?`;
      params.push(className);
    }
    if (is_overdue_only) {
      sql += ` AND b.due_date < CURDATE()`;
    }

    sql += ` ORDER BY b.due_date ASC, s.class ASC, s.name ASC`;
    const [rows] = await db.execute(sql, params);
    return rows;
  }
}

module.exports = new ReportRepository();
