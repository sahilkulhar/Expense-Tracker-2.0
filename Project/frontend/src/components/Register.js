import React, { useState } from 'react';

export default function Register(){
  const [username,setUsername]=useState('');
  const [password,setPassword]=useState('');
  const [email,setEmail]=useState('');
  const [phone,setPhone]=useState('');
  const [nominee,setNominee]=useState('');
  const [q1,setQ1]=useState(''); const [a1,setA1]=useState('');
  const [q2,setQ2]=useState(''); const [a2,setA2]=useState('');

  async function submit(e){
    e.preventDefault();
    const security_answers = [];
    if (q1 && a1) security_answers.push({question:q1,answer:a1});
    if (q2 && a2) security_answers.push({question:q2,answer:a2});
    const res = await fetch('/api/auth/register', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ username, password, email, phone, nominee_phone: nominee, security_answers })
    });
    const data = await res.json();
    if (data.success) window.location.href = '/';
    else alert(data.error || 'registration failed');
  }

  return (
    <div>
      <h2>Register</h2>
      <form onSubmit={submit}>
        <input placeholder="username" value={username} onChange={e=>setUsername(e.target.value)} /><br/>
        <input placeholder="password" value={password} onChange={e=>setPassword(e.target.value)} type="password" /><br/>
        <input placeholder="email" value={email} onChange={e=>setEmail(e.target.value)} /><br/>
        <input placeholder="phone" value={phone} onChange={e=>setPhone(e.target.value)} /><br/>
        <input placeholder="nominee phone" value={nominee} onChange={e=>setNominee(e.target.value)} /><br/>
        <h4>Security questions (at least 2)</h4>
        <input placeholder="question1" value={q1} onChange={e=>setQ1(e.target.value)}/><br/>
        <input placeholder="answer1" value={a1} onChange={e=>setA1(e.target.value)}/><br/>
        <input placeholder="question2" value={q2} onChange={e=>setQ2(e.target.value)}/><br/>
        <input placeholder="answer2" value={a2} onChange={e=>setA2(e.target.value)}/><br/>
        <button type="submit">Register</button>
      </form>
    </div>
  );
}