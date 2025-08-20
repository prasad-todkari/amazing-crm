const customerResponseEmail = ({
  userName,
  guestName,
  responseMethod,
  respondedAt,
  referenceComment,
  updatedStatus,
}) => {
  // Choose emoji dynamically based on method
  const getMethodEmoji = (method) => {
    if (!method) return "📞";
    const lower = method.toLowerCase();
    if (lower.includes("phone") || lower.includes("call")) return "📞";
    if (lower.includes("whatsapp")) return "💬";
    if (lower.includes("email")) return "📧";
    return "📞"; // fallback
  };

  const methodEmoji = getMethodEmoji(responseMethod);

  return `
  <div style="font-family: 'Segoe UI', Arial, sans-serif; background-color: #f4f7fb; padding:30px; color:#333;">
    <table width="100%" cellpadding="0" cellspacing="0" style="max-width:650px; margin:auto; background:#ffffff; border-radius:12px; box-shadow:0 4px 12px rgba(0,0,0,0.1); overflow:hidden;">
      
      <!-- Header -->
      <tr>
        <td style="background: linear-gradient(135deg, #e5464bff, #eb373dff); padding:25px; text-align:center; color:#fff;">
          <h1 style="margin:0; font-size:22px;">Feedback Response Confirmation</h1>
        </td>
      </tr>

      <!-- Body -->
      <tr>
        <td style="padding:25px 30px;">
          <p style="font-size:16px; margin-bottom:18px; color:#111;">
            Dear <strong>${guestName}</strong>,
          </p>

          <p style="font-size:15px; line-height:1.7; margin-bottom:25px;">
            We would like to confirm that <strong style="color:#4f46e5;">${userName}</strong> has 
            personally connected with you regarding your recent feedback. 
            Please find the details of your discussion below:
          </p>

          <!-- Details Card -->
          <div style="background:#f9fafb; border:1px solid #e5e7eb; border-radius:8px; padding:18px; margin-bottom:25px;">
            <table width="100%" cellpadding="0" cellspacing="0" style="font-size:15px; line-height:1.6;">
              <tr>
                <td style="padding:6px 0;"><strong>${methodEmoji} Response Method:</strong></td>
                <td style="padding:6px 0;">${responseMethod}</td>
              </tr>
              <tr>
                <td style="padding:6px 0;"><strong>📅 Responded On:</strong></td>
                <td style="padding:6px 0;">${new Date(respondedAt).toLocaleString()}</td>
              </tr>
              <tr>
                <td style="padding:6px 0; vertical-align:top;"><strong>💬 Discussion Summary:</strong></td>
                <td style="padding:6px 0;">${referenceComment}</td>
              </tr>
              <tr>
                <td style="padding:6px 0;"><strong>✅ Current Status:</strong></td>
                <td style="padding:6px 0; font-weight:600; color:${updatedStatus === "Satisfied" ? "#16a34a" : "#dc2626"};">
                  Customer is now ${updatedStatus}
                </td>
              </tr>
            </table>
          </div>

          <p style="font-size:15px; line-height:1.7; margin-bottom:25px;">
            We truly appreciate your time and valuable feedback. 
            Our team is committed to ensuring the best possible experience for you.
          </p>

          <!-- Call-to-action -->
          <div style="text-align:center; margin-bottom:25px;">
            <a href="#" style="background:#4f46e5; color:#fff; text-decoration:none; padding:12px 24px; border-radius:6px; font-size:15px; font-weight:600; display:inline-block;">
              Visit Our Website
            </a>
          </div>
        </td>
      </tr>

      <!-- Footer -->
      <tr>
        <td style="background:#f3f4f6; padding:18px; text-align:center; font-size:13px; color:#555;">
          © ${new Date().getFullYear()} <strong>Afoozo Pvt Ltd</strong> · Customer Care<br/>
          <span style="color:#888;">This is an automated confirmation email, please do not reply directly.</span>
        </td>
      </tr>
    </table>
  </div>
  `;
};

module.exports = { customerResponseEmail };
