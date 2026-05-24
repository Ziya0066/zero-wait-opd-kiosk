const express = require('express');
const Patient = require('../models/Patient');

const router = express.Router();

router.post('/save', async (req, res) => {
  try {
    const patient = await Patient.create(req.body);
    res.status(201).json({ success: true, id: patient._id });
  } catch (error) {
    console.error('Save patient error:', error);
    res.status(500).json({
      error: 'Failed to save patient record',
      details: error.message,
    });
  }
});

module.exports = router;
