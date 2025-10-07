import mongoose from 'mongoose';

const availabilitySlotSchema = new mongoose.Schema(
  {
    dayOfWeek: { type: Number, min: 0, max: 6, required: true },
    startTime: { type: String, required: true }, // "HH:mm"
    endTime: { type: String, required: true } // "HH:mm"
  },
  { _id: false }
);

const doctorSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    specialty: { type: String, required: true },
    bio: { type: String },
    photoUrl: { type: String },
    // Initial plain password shown to admin panel for sharing; not used for auth
    initialPassword: { type: String },
    availability: [availabilitySlotSchema]
  },
  { timestamps: true }
);

export default mongoose.model('Doctor', doctorSchema);


