const BREVO_URL = "https://api.brevo.com/v3/smtp/email";
const TIMEOUT_MS = 10 * 1000;

// Sends over HTTPS because Render's free plan blocks the SMTP ports.
// EMAIL_USER must be a verified sender in Brevo. Throws if the email isn't accepted.
const sendEmail = async ({ to, subject, text, html }) => {
  if (!process.env.BREVO_API_KEY || !process.env.EMAIL_USER) {
    throw new Error("BREVO_API_KEY and EMAIL_USER must be set to send email");
  }

  const response = await fetch(BREVO_URL, {
    method: "POST",
    headers: {
      "api-key": process.env.BREVO_API_KEY,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      sender: { name: "SpendWise Team", email: process.env.EMAIL_USER },
      to: [{ email: to }],
      subject,
      textContent: text,
      htmlContent: html,
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(`Brevo returned ${response.status}: ${await response.text()}`);
  }
};

export default sendEmail;
