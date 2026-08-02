import React, { useState } from 'react';
export default function AddExpense(){
  const userId = sessionStorage.getItem('userId');
  const [date, setDate] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [paymentMode, setPaymentMode] = useState('');
  async function submit(e){
    e.preventDefault();
    const res = await fetch('/api/expenses', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ user_id: userId, expense_date: date, amount, category, payment_mode: paymentMode })
    });
    const data = await res.json();
    if (data.success) window.location.href = '/dashboard';
    else alert(data.error || 'failed');
  }
  return (
    <div>
      <h2>Add Expense</h2>
      <form onSubmit={submit}>
        <input type="date" value={date} onChange={e=>setDate(e.target.value)} required/><br/>
        <input placeholder="amount" value={amount} onChange={e=>setAmount(e.target.value)} required/><br/>
        <input placeholder="category" value={category} onChange={e=>setCategory(e.target.value)} /><br/>
        <input placeholder="payment mode" value={paymentMode} onChange={e=>setPaymentMode(e.target.value)} /><br/>
        <button type="submit">Add</button>
      </form>
    </div>
  );
}