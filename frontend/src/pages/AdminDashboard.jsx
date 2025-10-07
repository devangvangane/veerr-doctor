import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'

export default function AdminDashboard(){
  const { token } = useAuth()
  const [doctors, setDoctors] = useState([])
  const [form, setForm] = useState({ name:'', email:'', specialty:'', bio:'', availability: [] })
  const [slot, setSlot] = useState({ dayOfWeek: 1, startTime: '09:00', endTime: '17:00' })
  const [error, setError] = useState('')
  const [generatedPassword, setGeneratedPassword] = useState('')

  async function load(){
    const d = await fetch('/api/doctors').then(r=>r.json())
    setDoctors(d)
  }
  useEffect(()=>{ load() },[])

  function addSlot(){
    setForm(f => ({ ...f, availability: [...f.availability, slot] }))
  }

  async function createDoctor(e){
    e.preventDefault()
    setError('')
    try{
      const res = await fetch('/api/doctors', {
        method:'POST', headers:{'Content-Type':'application/json', Authorization:`Bearer ${token}`},
        body: JSON.stringify(form)
      })
      const data = await res.json()
      if(!res.ok) throw new Error(data.message||'Failed to create')
      setGeneratedPassword(data.generatedPassword||'')
      setForm({ name:'', email:'', specialty:'', bio:'', availability: [] })
      setSlot({ dayOfWeek: 1, startTime: '09:00', endTime: '17:00' })
      load()
    }catch(err){ setError(err.message) }
  }

  async function removeDoctor(id){
    await fetch(`/api/doctors/${id}`, { method:'DELETE', headers:{ Authorization:`Bearer ${token}` } })
    load()
  }

  return (
    <div className="container">
      <h2>Admin Dashboard</h2>
      <div className="grid2">
        <div>
          <h3>Create Doctor</h3>
          <form className="card" onSubmit={createDoctor}>
            <input placeholder="Name" value={form.name} onChange={e=> setForm(f=>({...f, name:e.target.value}))} />
            <input placeholder="Email" value={form.email} onChange={e=> setForm(f=>({...f, email:e.target.value}))} />
            <input placeholder="Specialty" value={form.specialty} onChange={e=> setForm(f=>({...f, specialty:e.target.value}))} />
            <textarea placeholder="Bio" value={form.bio} onChange={e=> setForm(f=>({...f, bio:e.target.value}))} />
            <div className="row">
              <select value={slot.dayOfWeek} onChange={e=> setSlot(s=>({...s, dayOfWeek:Number(e.target.value)}))}>
                {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d,i)=> <option key={i} value={i}>{d}</option>)}
              </select>
              <input type="time" value={slot.startTime} onChange={e=> setSlot(s=>({...s, startTime:e.target.value}))} />
              <input type="time" value={slot.endTime} onChange={e=> setSlot(s=>({...s, endTime:e.target.value}))} />
              <button type="button" className="btn" onClick={addSlot}>Add slot</button>
            </div>
            <div className="muted small">{form.availability.map((s,idx)=>(<span key={idx} className="chip">{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][s.dayOfWeek]} {s.startTime}-{s.endTime}</span>))}</div>
            {generatedPassword && <div className="card">Generated Password: <b>{generatedPassword}</b></div>}
            {error && <div className="error">{error}</div>}
            <button className="btn" type="submit">Create</button>
          </form>
        </div>
        <div>
          <h3>Doctors</h3>
          <div className="list">
            {doctors.map(d => (
              <div key={d._id} className="card">
                <div className="title">{d.name} — {d.specialty}</div>
                <div className="muted small">{d.availability?.map(s => `${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][s.dayOfWeek]} ${s.startTime}-${s.endTime}`).join(', ')||'—'}</div>
                {d.initialPassword && <div className="small">Initial Password: <b>{d.initialPassword}</b></div>}
                <div className="row right"><button className="btn danger" onClick={()=> removeDoctor(d._id)}>Remove</button></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}


