const express = require('express');
const cors = require('cors');
const fs = require('fs-extra');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const FILE_PATH = path.join(__dirname, 'emails.json');

// Ensure the JSON file exists
fs.ensureFileSync(FILE_PATH);
fs.writeJsonSync(FILE_PATH, fs.readJsonSync(FILE_PATH, { throws: false }) || []);

// Async function to safely append email
async function saveEmail(newEmail) {
  try {
    const emails = await fs.readJson(FILE_PATH, { throws: false }) || [];
    emails.push(newEmail);
    await fs.writeJson(FILE_PATH, emails, { spaces: 2 });
    return true;
  } catch (err) {
    console.error('Error saving email:', err);
    return false;
  }
}

// POST endpoint
app.post('/emails', async (req, res) => {
  const { email, response } = req.body;

  // Basic validation
  if (!email || !response) {
    return res.status(400).json({ message: 'Email and response are required' });
  }

  const success = await saveEmail({ email, response, timestamp: new Date().toISOString() });
  if (success) {
    return res.status(200).json({ message: 'Email saved successfully' });
  } else {
    return res.status(500).json({ message: 'Failed to save email' });
  }
});

// Production port
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
