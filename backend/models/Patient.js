const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema(
  {
    name: String,
    age: Number,
    gender: String,
    summary: String,
    department: String,
    urgency: String,
    possible_conditions: [String],
    language: String,
    chatHistory: [{ role: String, content: String }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Patient', patientSchema);
