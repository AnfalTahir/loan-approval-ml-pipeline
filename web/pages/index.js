import { useState } from "react";

export default function Home() {
  const [form, setForm] = useState({
    ApplicantIncome: 65000,
    CoapplicantIncome: 15000,
    LoanAmount: 140,
    Loan_Amount_Term: 360,
    Credit_History: 1,
    Education: "Graduate",
    Property_Area: "Semiurban",
    Self_Employed: "No",
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      setResult(data);
    } catch (err) {
      setResult({ error: "Prediction failed. Check API server." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ maxWidth: 640, margin: "40px auto", fontFamily: "sans-serif", padding: "0 16px" }}>
      <h1>Loan Approval Prediction</h1>
      <p>scikit-learn Pipeline + Cross-Validated GridSearchCV</p>

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12 }}>
        <label>
          Applicant Income:
          <input type="number" name="ApplicantIncome" value={form.ApplicantIncome} onChange={handleChange} required />
        </label>
        <label>
          Coapplicant Income:
          <input type="number" name="CoapplicantIncome" value={form.CoapplicantIncome} onChange={handleChange} />
        </label>
        <label>
          Loan Amount (in thousands):
          <input type="number" name="LoanAmount" value={form.LoanAmount} onChange={handleChange} required />
        </label>
        <label>
          Credit History:
          <select name="Credit_History" value={form.Credit_History} onChange={handleChange}>
            <option value={1}>1 (Good Credit History)</option>
            <option value={0}>0 (Poor / No History)</option>
          </select>
        </label>
        <label>
          Education:
          <select name="Education" value={form.Education} onChange={handleChange}>
            <option value="Graduate">Graduate</option>
            <option value="Not Graduate">Not Graduate</option>
          </select>
        </label>
        <label>
          Property Area:
          <select name="Property_Area" value={form.Property_Area} onChange={handleChange}>
            <option value="Urban">Urban</option>
            <option value="Semiurban">Semiurban</option>
            <option value="Rural">Rural</option>
          </select>
        </label>
        <button type="submit" disabled={loading} style={{ padding: 10, cursor: "pointer" }}>
          {loading ? "Predicting..." : "Predict Loan Status"}
        </button>
      </form>

      {result && !result.error && (
        <div style={{ marginTop: 24, padding: 16, border: "1px solid #ccc", borderRadius: 8 }}>
          <h2>Decision: {result.decision}</h2>
          <p>Approval Probability: {(result.approval_probability * 100).toFixed(2)}%</p>
          <p>
            Test Set Metrics — Accuracy: {(result.model_metrics.accuracy * 100).toFixed(1)}% | F1:{" "}
            {result.model_metrics.f1.toFixed(3)} | ROC-AUC: {result.model_metrics.roc_auc.toFixed(3)}
          </p>
        </div>
      )}
    </main>
  );
}
