import React, { useState } from 'react';

export default function Login(){
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  async function submit(e){
    e.preventDefault();
    const res = await fetch('/api/auth/login', {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ username, password })
    });
    const data = await res.json();
    if (data.success) {
      // store minimal user context
      sessionStorage.setItem('userId', data.userId);
      window.location.href = '/dashboard';
    } else {
      alert(data.error || 'login failed');
    }
  }
  return (
    <div>
      <h2>Login</h2>
      <form onSubmit={submit}>
        <div><input placeholder="username" value={username} onChange={e=>setUsername(e.target.value)} /></div>
        <div><input placeholder="password" value={password} onChange={e=>setPassword(e.target.value)} type="password" /></div>
        <button type="submit">Login</button>
      </form>
      <a href="/register">Register</a>
    </div>
  );
}