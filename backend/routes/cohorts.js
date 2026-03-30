import express from 'express';
import Cohort from '../models/Cohort.js';
import { authenticateToken, adminOnly } from '../middleware/auth.js';

const router = express.Router();

// Get all cohorts
router.get('/', authenticateToken, async (req, res) => {
  try {
    const cohorts = await Cohort.find()
      .populate('interns', 'name email role')
      .populate('mentors', 'name email role')
      .sort({ startDate: -1 });

    res.json(cohorts);
  } catch (error) {
    console.error('Error fetching cohorts:', error);
    res.status(500).json({ message: 'Error fetching cohorts', error: error.message });
  }
});

// Get cohort by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const cohort = await Cohort.findById(req.params.id)
      .populate('interns', 'name email role')
      .populate('mentors', 'name email role');

    if (!cohort) {
      return res.status(404).json({ message: 'Cohort not found' });
    }

    res.json(cohort);
  } catch (error) {
    console.error('Error fetching cohort:', error);
    res.status(500).json({ message: 'Error fetching cohort', error: error.message });
  }
});

// Create cohort (Admin only)
router.post('/', authenticateToken, adminOnly, async (req, res) => {
  try {
    const { name, startDate, endDate, description } = req.body;

    if (!name || !startDate || !endDate) {
      return res.status(400).json({ message: 'Name, startDate, and endDate are required' });
    }

    if (new Date(startDate) >= new Date(endDate)) {
      return res.status(400).json({ message: 'Start date must be before end date' });
    }

    const newCohort = new Cohort({
      name,
      startDate,
      endDate,
      description,
    });

    await newCohort.save();

    res.status(201).json({
      message: 'Cohort created successfully',
      cohort: newCohort,
    });
  } catch (error) {
    console.error('Error creating cohort:', error);
    res.status(500).json({ message: 'Error creating cohort', error: error.message });
  }
});

// Update cohort (Admin only)
router.put('/:id', authenticateToken, adminOnly, async (req, res) => {
  try {
    const { name, startDate, endDate, description, status } = req.body;

    const cohort = await Cohort.findById(req.params.id);
    if (!cohort) {
      return res.status(404).json({ message: 'Cohort not found' });
    }

    if (name) cohort.name = name;
    if (startDate) cohort.startDate = startDate;
    if (endDate) cohort.endDate = endDate;
    if (description) cohort.description = description;
    if (status) cohort.status = status;

    await cohort.save();

    res.json({
      message: 'Cohort updated successfully',
      cohort,
    });
  } catch (error) {
    console.error('Error updating cohort:', error);
    res.status(500).json({ message: 'Error updating cohort', error: error.message });
  }
});

// Add intern to cohort (Admin only)
router.post('/:id/add-intern', authenticateToken, adminOnly, async (req, res) => {
  try {
    const { internId } = req.body;

    const cohort = await Cohort.findById(req.params.id);
    if (!cohort) {
      return res.status(404).json({ message: 'Cohort not found' });
    }

    if (cohort.interns.includes(internId)) {
      return res.status(400).json({ message: 'Intern already in cohort' });
    }

    cohort.interns.push(internId);
    await cohort.save();

    res.json({
      message: 'Intern added to cohort successfully',
      cohort,
    });
  } catch (error) {
    console.error('Error adding intern:', error);
    res.status(500).json({ message: 'Error adding intern', error: error.message });
  }
});

// Add mentor to cohort (Admin only)
router.post('/:id/add-mentor', authenticateToken, adminOnly, async (req, res) => {
  try {
    const { mentorId } = req.body;

    const cohort = await Cohort.findById(req.params.id);
    if (!cohort) {
      return res.status(404).json({ message: 'Cohort not found' });
    }

    if (cohort.mentors.includes(mentorId)) {
      return res.status(400).json({ message: 'Mentor already in cohort' });
    }

    cohort.mentors.push(mentorId);
    await cohort.save();

    res.json({
      message: 'Mentor added to cohort successfully',
      cohort,
    });
  } catch (error) {
    console.error('Error adding mentor:', error);
    res.status(500).json({ message: 'Error adding mentor', error: error.message });
  }
});

// Delete cohort (Admin only)
router.delete('/:id', authenticateToken, adminOnly, async (req, res) => {
  try {
    const cohort = await Cohort.findById(req.params.id);
    if (!cohort) {
      return res.status(404).json({ message: 'Cohort not found' });
    }

    await Cohort.findByIdAndDelete(req.params.id);

    res.json({ message: 'Cohort deleted successfully' });
  } catch (error) {
    console.error('Error deleting cohort:', error);
    res.status(500).json({ message: 'Error deleting cohort', error: error.message });
  }
});

export default router;
