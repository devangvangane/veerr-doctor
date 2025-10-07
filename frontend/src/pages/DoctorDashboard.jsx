import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'

export default function DoctorDashboard(){
  const { token } = useAuth()
  const [profile, setProfile] = useState(null)
  const [appointments, setAppointments] = useState([])

  useEffect(()=>{ (async()=>{
    const prof = await fetch('/api/doctors/me', { headers:{ Authorization:`Bearer ${token}` } }).then(r=>r.json())
    setProfile(prof)
    if(prof?._id){
      const appts = await fetch(`/api/appointments?doctorId=${prof._id}`, { headers:{ Authorization:`Bearer ${token}` } }).then(r=>r.json())
      setAppointments(appts)
    }
  })() },[token])

  return (
    <div className="container">
      <h2>Doctor Dashboard</h2>
      {profile && (
        <div className="card">
          <div className="title">{profile.name} — {profile.specialty}</div>
          <div className="muted small">Availability: {profile.availability?.map(s => `${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][s.dayOfWeek]} ${s.startTime}-${s.endTime}`).join(', ')||'—'}</div>
        </div>
      )}
      <h3>Upcoming Appointments</h3>
      <div className="list">
        {appointments.map(a => (
          <div key={a._id} className="card">
            <div className="title">{a.date} {a.startTime}-{a.endTime}</div>
            <div className="muted small">Patient: {a.patient?.name || 'N/A'} ({a.patient?._id})</div>
            {a.description && <div className="small">{a.description}</div>}
          </div>
        ))}
      </div>
    </div>
  )
}


