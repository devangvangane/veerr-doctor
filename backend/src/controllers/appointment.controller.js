import Appointment from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';

function timeToMinutes(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function isWithinAvailability(doctor, date, startTime, endTime) {
  const day = new Date(date).getDay();
  const start = timeToMinutes(startTime);
  const end = timeToMinutes(endTime);
  return doctor.availability.some((slot) => {
    if (slot.dayOfWeek !== day) return false;
    const s = timeToMinutes(slot.startTime);
    const e = timeToMinutes(slot.endTime);
    return start >= s && end <= e && start < end;
  });
}

export async function listAppointments(req, res) {
  const filter = {};
  if (req.user.role === 'patient') filter.patient = req.user.id;
  if (req.user.role === 'doctor') filter.doctor = req.query.doctorId; // pass doctorId for doctor user
  const appts = await Appointment
    .find(filter)
    .populate('doctor')
    .populate('patient', 'name email')
    .sort({ date: 1, startTime: 1 });
  res.json(appts);
}

export async function createAppointment(req, res) {
  try {
    const { doctorId, date, startTime, endTime, description } = req.body;
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

    if (!isWithinAvailability(doctor, date, startTime, endTime)) {
      return res.status(400).json({ message: 'Requested time outside doctor availability' });
    }

    const overlap = await Appointment.findOne({
      doctor: doctorId,
      date,
      $or: [
        { startTime: { $lt: endTime }, endTime: { $gt: startTime } }
      ]
    });
    if (overlap) return res.status(400).json({ message: 'Time slot already booked' });

    const appt = await Appointment.create({
      doctor: doctorId,
      patient: req.user.id,
      date,
      startTime,
      endTime,
      description
    });
    const populated = await appt.populate('doctor');
    res.status(201).json(populated);
  } catch (err) {
    res.status(400).json({ message: 'Failed to create appointment' });
  }
}

export async function deleteAppointment(req, res) {
  try {
    const appt = await Appointment.findById(req.params.id);
    if (!appt) return res.status(404).json({ message: 'Not found' });
    if (req.user.role !== 'admin' && String(appt.patient) !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    await appt.deleteOne();
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ message: 'Delete failed' });
  }
}


