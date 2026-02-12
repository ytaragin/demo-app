const express = require("express");
const { validateEmail, validateAge } = require("demo-utils");

const app = express();
app.use(express.json());

app.post("/register", (req, res) => {
  const { email, age } = req.body;

  const emailResult = validateEmail(email);
  if (!emailResult.valid) {
    return res.status(400).json({ error: emailResult.error });
  }

  // BUG: still using the old single-argument API
  const ageResult = validateAge(age);
  if (!ageResult.valid) {
    return res.status(400).json({ error: ageResult.error });
  }

  return res.status(201).json({ message: "User registered", email, age });
});

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// Only start if run directly
if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

module.exports = app;
