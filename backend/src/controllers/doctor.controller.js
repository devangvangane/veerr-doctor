import Doctor from '../models/Doctor.js';
import User from '../models/User.js';

export async function listDoctors(req, res) {
  const doctors = await Doctor.find();
  res.json(doctors);
}

function generateDoctorPassword(name, specialty){
  const base = `${name}`.trim().split(/\s+/)[0].toLowerCase()
  const spec = `${specialty}`.trim().split(/\s+/)[0].toLowerCase()
  const rand = Math.floor(100 + Math.random()*900)
  return `${base}@${spec}${rand}`
}

export async function createDoctor(req, res) {
  try {
    const { name, specialty, bio, photoUrl, availability, email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required' });
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Email already in use' });

    const password = generateDoctorPassword(name, specialty);
    const user = await User.create({ name, email, password, role: 'doctor' });
    const doctor = await Doctor.create({ user: user._id, name, specialty, bio, photoUrl, availability, initialPassword: password });

    res.status(201).json({ doctor, generatedPassword: password });
  } catch (err) {
    res.status(400).json({ message: 'Invalid doctor data' });
  }
}

export async function updateDoctor(req, res) {
  try {
    const doctor = await Doctor.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!doctor) return res.status(404).json({ message: 'Not found' });
    res.json(doctor);
  } catch (err) {
    res.status(400).json({ message: 'Update failed' });
  }
}

export async function deleteDoctor(req, res) {
  try {
    const doctor = await Doctor.findByIdAndDelete(req.params.id);
    if (!doctor) return res.status(404).json({ message: 'Not found' });
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ message: 'Delete failed' });
  }
}

export async function getMyDoctorProfile(req, res) {
  try {
    const doc = await Doctor.findOne({ user: req.user.id });
    if (!doc) return res.status(404).json({ message: 'Doctor profile not found' });
    res.json(doc);
  } catch (err) {
    res.status(400).json({ message: 'Failed to load profile' });
  }
}


