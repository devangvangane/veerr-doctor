import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'

function timeToMinutes(t){ const [h,m] = t.split(':').map(Number); return h*60+m }

export default function PatientDashboard(){
  const { token } = useAuth()
  const [doctors, setDoctors] = useState([])
  const [appointments, setAppointments] = useState([])
  const [form, setForm] = useState({ doctorId: '', date: '', startTime: '', endTime: '', description: '' })
  const [error, setError] = useState('')

  useEffect(() => { (async () => {
    const d = await fetch('/api/doctors').then(r=>r.json())
    setDoctors(d)
    const a = await fetch('/api/appointments', { headers: { Authorization: `Bearer ${token}` } }).then(r=>r.json())
    setAppointments(a)
  })() }, [token])

  const selectedDoctor = useMemo(() => doctors.find(d => d._id === form.doctorId), [doctors, form.doctorId])

  const takenSlots = useMemo(() => appointments.filter(a => a.doctor?._id === form.doctorId && a.date === form.date), [appointments, form])

  function isSlotFree(start, end){
    const s = timeToMinutes(start), e = timeToMinutes(end)
    return takenSlots.every(t => !(timeToMinutes(t.startTime) < e && timeToMinutes(t.endTime) > s))
  }

  async function book(e){
    e.preventDefault()
    setError('')
    try{
      const res = await fetch('/api/appointments', {
        method:'POST',
        headers:{ 'Content-Type':'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ...form })
      })
      const data = await res.json()
      if(!res.ok) throw new Error(data.message||'Booking failed')
      setAppointments(prev => [...prev, data])
      setForm(f => ({ ...f, startTime:'', endTime:'', description:'' }))
    }catch(err){ setError(err.message) }
  }

  return (
    <div className="container">
      <h2>Patient Dashboard</h2>
      <div className="grid2">
        <div>
          <h3>Doctors</h3>
          <div className="list">
            {doctors.map(d => (
              <div key={d._id} className={`card clickable ${form.doctorId===d._id?'active':''}`} onClick={()=> setForm(f => ({...f, doctorId: d._id}))}>
                <div className="row">
                  <div>
                    <div className="title">{d.name}</div>
                    <div className="muted">{d.specialty}</div>
                  </div>
                </div>
                <div className="muted small">Availability: {d.availability?.map(s => `${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][s.dayOfWeek]} ${s.startTime}-${s.endTime}`).join(', ')||'—'}</div>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h3>Book Appointment</h3>
          <form className="card" onSubmit={book}>
            <select value={form.doctorId} onChange={e=> setForm(f=>({...f, doctorId:e.target.value}))}>
              <option value="">Select doctor</option>
              {doctors.map(d => <option key={d._id} value={d._id}>{d.name} — {d.specialty}</option>)}
            </select>
            <input type="date" value={form.date} onChange={e=> setForm(f=>({...f, date:e.target.value}))} />
            <div className="row">
              <input type="time" value={form.startTime} onChange={e=> setForm(f=>({...f, startTime:e.target.value}))} />
              <input type="time" value={form.endTime} onChange={e=> setForm(f=>({...f, endTime:e.target.value}))} />
            </div>
            <input placeholder="Description (optional)" value={form.description} onChange={e=> setForm(f=>({...f, description:e.target.value}))} />
            {selectedDoctor && form.date && form.startTime && form.endTime && !isSlotFree(form.startTime, form.endTime) && (
              <div className="error">This time overlaps an existing appointment.</div>
            )}
            {error && <div className="error">{error}</div>}
            <button className="btn" type="submit" disabled={!form.doctorId || !form.date || !form.startTime || !form.endTime}>Book</button>
          </form>

          <h3>Your Appointments</h3>
          <div className="list">
            {appointments.map(a => (
              <div key={a._id} className="card">
                <div className="title">{a.doctor?.name}</div>
                <div className="muted">{a.date} {a.startTime}-{a.endTime}</div>
                {a.description && <div className="small">{a.description}</div>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}


