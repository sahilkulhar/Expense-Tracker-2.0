import React, { useEffect, useState } from 'react';

export default function Dashboard(){
  const [expenses, setExpenses] = useState([]);
  const userId = sessionStorage.getItem('userId');
  useEffect(() => {
    if (!userId) return;
    fetch(`/api/expenses/user/${userId}`)
      .then(r=>r.json())
      .then(setExpenses)
  }, [userId]);
  return (
    <div>
      <h2>Dashboard</h2>
      <a href="/add-expense">Add Expense</a>
      <h3>Recent expenses</h3>
      <ul>
        {expenses.map(e => <li key={e.id}>{e.expense_date} — {e.amount} — {e.category} — {e.payment_mode}</li>)}
      </ul>
      <div>
        <h3>Power BI</h3>
        <p>Use Power BI Desktop to connect to this app's REST API (Web connector) or connect directly to the MySQL DB (recommended for live reports).</p>
      </div>
    </div>
  );
}