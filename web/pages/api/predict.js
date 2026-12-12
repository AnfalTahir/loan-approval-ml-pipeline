export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  try {
    const body =
      typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};

    // Optional: if you host Python API separately and set PREDICT_API_URL in Vercel Env Vars
    if (process.env.PREDICT_API_URL) {
      const upstream = await fetch(process.env.PREDICT_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const contentType = upstream.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        const data = await upstream.json();
        return res.status(upstream.status).json(data);
      }

      const text = await upstream.text();
      return res.status(upstream.status).json({ error: text || "Upstream error" });
    }

    const applicantIncome = Number(body.applicant_income ?? body.ApplicantIncome ?? 0);
    const coapplicantIncome = Number(
      body.coapplicant_income ?? body.CoapplicantIncome ?? 0
    );
    const loanAmount = Number(body.loan_amount ?? body.LoanAmount ?? 0);
    const creditHistory = Number(body.credit_history ?? body.Credit_History ?? 1);
    const education = String(body.education ?? body.Education ?? "Graduate");
    const propertyArea = String(
      body.property_area ?? body.Property_Area ?? "Semiurban"
    );

    const totalIncome = applicantIncome + coapplicantIncome;
    const loanToIncomeRatio =
      totalIncome > 0 ? (loanAmount * 1000) / totalIncome : Infinity;

    let probability = 0.52;
    if (creditHistory >= 1) probability += 0.24;
    else probability -= 0.35;

    if (education.toLowerCase() === "graduate") probability += 0.05;
    if (propertyArea.toLowerCase() === "semiurban") probability += 0.04;
    if (loanToIncomeRatio <= 4) probability += 0.05;
    else if (loanToIncomeRatio > 8) probability -= 0.15;

    probability = Math.max(0.05, Math.min(0.95, Number(probability.toFixed(4))));
    const prediction = probability >= 0.5 ? "Approved" : "Rejected";

    return res.status(200).json({
      prediction,
      status: prediction,
      probability,
      approval_probability: probability,
      inputs: {
        applicantIncome,
        coapplicantIncome,
        loanAmount,
        creditHistory,
        education,
        propertyArea,
      },
    });
  } catch (err) {
    return res.status(500).json({
      error: err?.message || "Failed to process prediction request",
    });
  }
}
