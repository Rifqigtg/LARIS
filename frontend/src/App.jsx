import GrowthRoadmap from "./GrowthRoadmap";
import DigitalLearning from "./DigitalLearning";
import ExploreUMKM from "./ExploreUMKM";
import ModelPerformance from "./ModelPerformance";

import { useState } from "react";
import {
  LayoutDashboard,
  ClipboardList,
  BrainCircuit,
  BookOpen,
  MapPin,
  Settings,
  Bell,
  Search,
  ArrowRight,
  ArrowUpRight,
  Sparkles,
  Store,
  Menu,
  X,
  CircleHelp,
  CheckCircle2,
  Lightbulb,
  ShieldCheck,
  Target,
  ChartNoAxesCombined
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from "recharts";

import "./App.css";
import "./AIAnalysis.css";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";


const navigation = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "assessment", label: "Digital Assessment", icon: ClipboardList },
  { id: "analysis", label: "AI Analysis", icon: BrainCircuit },
  { id: "roadmap", label: "Growth Roadmap", icon: Target },
  { id: "learning", label: "Digital Learning", icon: BookOpen },
  { id: "explore", label: "Explore UMKM", icon: MapPin },
  { id: "performance", label: "Model Performance", icon: ChartNoAxesCombined },
  { id: "explore", label: "Explore UMKM", icon: MapPin }
];

const demoBarrierData = [
  { name: "Digital Skills", value: 87.79 },
  { name: "Device Access", value: 8.45 },
  { name: "Awareness", value: 3.4 }
];

const initialAssessment = {
  province: "Jawa Barat",
  business_sector: "Kuliner",
  business_scale: "Mikro",
  employee_count: "4",
  digital_skill_score_1_5: "2",
  internet_quality_score_1_5: "3",
  device_access_score_1_5: "2",
  management_support_score_1_5: "3",
  digital_awareness_score_1_5: "2",
  digital_trust_score_1_5: "3",
  monthly_technology_budget_idr: "500000",
  uses_pos: "0",
  uses_qris: "1",
  uses_social_media_marketing: "1",
  uses_ecommerce: "0",
  uses_digital_bookkeeping: "0"
};

const scoreFields = [
  { name: "digital_skill_score_1_5", label: "Digital Skills" },
  { name: "internet_quality_score_1_5", label: "Internet Quality" },
  { name: "device_access_score_1_5", label: "Device Access" },
  { name: "management_support_score_1_5", label: "Management Support" },
  { name: "digital_awareness_score_1_5", label: "Digital Awareness" },
  { name: "digital_trust_score_1_5", label: "Digital Trust" }
];

const adoptionFields = [
  { name: "uses_pos", label: "Menggunakan aplikasi POS?" },
  { name: "uses_qris", label: "Menggunakan QRIS?" },
  { name: "uses_social_media_marketing", label: "Menggunakan pemasaran media sosial?" },
  { name: "uses_ecommerce", label: "Menggunakan marketplace / e-commerce?" },
  { name: "uses_digital_bookkeeping", label: "Menggunakan pembukuan digital?" }
];

const readinessDimensionNames = {
  digital_skill_score_1_5: "Keterampilan Digital",
  internet_quality_score_1_5: "Kualitas Internet",
  device_access_score_1_5: "Akses Perangkat",
  management_support_score_1_5: "Dukungan Manajemen",
  digital_awareness_score_1_5: "Kesadaran Teknologi",
  budget_score: "Anggaran Teknologi"
};

const dimensionRecommendations = {
  "Keterampilan Digital": "Mulai dengan pelatihan singkat tentang aplikasi kasir, pemasaran digital, dan pengelolaan akun bisnis.",
  "Kualitas Internet": "Evaluasi kestabilan dan biaya koneksi internet yang digunakan untuk operasional usaha.",
  "Akses Perangkat": "Identifikasi perangkat minimum yang dibutuhkan, misalnya ponsel bisnis atau komputer bersama.",
  "Dukungan Manajemen": "Tetapkan waktu dan tanggung jawab sederhana untuk mencoba satu proses digital di dalam usaha.",
  "Kesadaran Teknologi": "Pelajari contoh penggunaan teknologi yang relevan dengan sektor usaha dan kebutuhan pelanggan.",
  "Anggaran Teknologi": "Mulai dari alat digital gratis atau berbiaya rendah dan susun anggaran teknologi secara bertahap."
};

function getReadinessDimensions(analysis) {
  const input = analysis?.assessment_input;
  const budgetScore = analysis?.digital_readiness?.budget_score;

  if (!input || budgetScore == null) return [];

  return [
    {
      dimension: "Digital Skills",
      label: "Keterampilan Digital",
      score: Number(input.digital_skill_score_1_5)
    },
    {
      dimension: "Internet",
      label: "Kualitas Internet",
      score: Number(input.internet_quality_score_1_5)
    },
    {
      dimension: "Device Access",
      label: "Akses Perangkat",
      score: Number(input.device_access_score_1_5)
    },
    {
      dimension: "Management",
      label: "Dukungan Manajemen",
      score: Number(input.management_support_score_1_5)
    },
    {
      dimension: "Awareness",
      label: "Kesadaran Teknologi",
      score: Number(input.digital_awareness_score_1_5)
    },
    {
      dimension: "Budget",
      label: "Anggaran Teknologi",
      score: Number(budgetScore)
    }
  ];
}

function Sidebar({ activeTab, setActiveTab, open, setOpen }) {
  return (
    <>
      {open && (
        <button
          className="sidebar-overlay"
          onClick={() => setOpen(false)}
          aria-label="Close navigation"
        />
      )}

      <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon"><Store size={23} /></div>
          <div>
            <h1>LARIS</h1>
            <span>LOCAL BUSINESS INTELLIGENCE</span>
          </div>
          <button
            className="mobile-close"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
          >
            <X size={19} />
          </button>
        </div>

        <div className="nav-section">
          <p className="nav-heading">MAIN MENU</p>
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`nav-item ${activeTab === item.id ? "active" : ""}`}
                onClick={() => {
                  setActiveTab(item.id);
                  setOpen(false);
                }}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon"><CircleHelp size={19} /></div>
            <strong>Need some help?</strong>
            <p>Learn how LARIS helps your business grow digitally.</p>
            <button onClick={() => setActiveTab("learning")}>
              Explore guides <ArrowRight size={14} />
            </button>
          </div>

          <button
            className={`nav-item ${activeTab === "settings" ? "active" : ""}`}
            onClick={() => setActiveTab("settings")}
          >
            <Settings size={19} />
            <span>Settings</span>
          </button>

          <div className="sidebar-footer">
            <div className="avatar">L</div>
            <div>
              <strong>LARIS Platform</strong>
              <span>UMKM Digital Growth</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

function Dashboard({ setActiveTab, latestAnalysis }) {
  const readiness = latestAnalysis?.digital_readiness;
  const barriers = latestAnalysis?.top_barriers?.length
    ? latestAnalysis.top_barriers.map((item) => ({
        name: item.barrier,
        value: item.probability
      }))
    : demoBarrierData;

  return (
    <div className="dashboard-content">
      <section className="welcome-section">
        <div>
          <div className="eyebrow"><Sparkles size={15} /> DIGITAL GROWTH STARTS HERE</div>
          <h2>Selamat datang di LARIS!</h2>
          <p>Kenali kesiapan digital usaha Anda dan temukan langkah terbaik untuk berkembang.</p>
        </div>
        <div className="demo-badge"><span /> {latestAnalysis ? "LATEST ASSESSMENT" : "DEMO DATA"}</div>
      </section>

      <section className="hero-card">
        <div className="hero-content">
          <span className="hero-label">LOCAL ANALYTICS &amp; READINESS INTELLIGENCE</span>
          <h2>Usaha kecil,<br />peluang besar.</h2>
          <p>Mulai perjalanan digital bisnis Anda bersama LARIS. Ukur kesiapan, kenali hambatan, dan temukan peluang untuk berkembang.</p>
          <button className="primary-button" onClick={() => setActiveTab("assessment")}>
            Mulai Digital Assessment <ArrowRight size={17} />
          </button>
        </div>
        <div className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1000&q=85"
            alt="Suasana usaha kuliner lokal"
          />
          <div className="image-caption"><Store size={17} /><span>Growing local businesses</span></div>
        </div>
      </section>

      <section className="section-heading">
        <div>
          <span className="section-kicker">YOUR BUSINESS OVERVIEW</span>
          <h3>Digital Readiness Overview</h3>
          <p>{latestAnalysis ? "Ringkasan assessment terakhir." : "Contoh hasil pengujian sistem LARIS."}</p>
        </div>
        <span className="small-demo-label">{latestAnalysis?.prediction_type === "synthetic_demo" || !latestAnalysis ? "SIMULATED RESULT" : "ASSESSMENT RESULT"}</span>
      </section>

      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-top">
            <span>Readiness Score</span>
            <div className="stat-icon green"><LayoutDashboard size={19} /></div>
          </div>
          <div className="stat-number">{readiness?.readiness_score ?? 51}<span>/100</span></div>
          <p>Digital readiness assessment</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Readiness Category</span>
            <div className="stat-icon orange"><Lightbulb size={19} /></div>
          </div>
          <div className="stat-category">{readiness?.readiness_category ?? "Intermediate"}</div>
          <p>Initial digital development stage</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Main Barrier</span>
            <div className="stat-icon brown"><BrainCircuit size={19} /></div>
          </div>
          <div className="stat-category barrier-text">{latestAnalysis?.main_barrier ?? "Digital Skills"}</div>
          <p>Model probability: {latestAnalysis?.model_probability ?? 87.79}%</p>
        </div>
      </section>

      <section className="analysis-grid">
        <div className="panel barrier-panel">
          <div className="panel-heading">
            <div>
              <span className="section-kicker">MACHINE LEARNING</span>
              <h3>Main Barrier Analysis</h3>
            </div>
            <div className="panel-icon"><BrainCircuit size={20} /></div>
          </div>
          <p className="panel-description">Probabilitas hambatan dari assessment terakhir atau contoh demonstrasi.</p>
          <div className="chart-area">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barriers} layout="vertical" margin={{ top: 5, right: 20, left: 5, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#EAE4D8" />
                <XAxis type="number" domain={[0, 100]} tick={{ fill: "#817C70", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" width={125} tick={{ fill: "#514D44", fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(value) => [`${value}%`, "Probability"]} contentStyle={{ borderRadius: "10px", border: "1px solid #EAE4D8" }} />
                <Bar dataKey="value" fill="#71845B" radius={[0, 6, 6, 0]} barSize={19} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-footnote"><ShieldCheck size={15} /> Logistic Regression · {latestAnalysis?.prediction_type === "synthetic_demo" || !latestAnalysis ? "Synthetic demo dataset" : "Assessment data"}</div>
        </div>

        <div className="panel recommendation-panel">
          <div className="panel-heading">
            <div>
              <span className="section-kicker">RECOMMENDED ACTIONS</span>
              <h3>Start Growing</h3>
            </div>
            <div className="panel-icon orange-icon"><Lightbulb size={20} /></div>
          </div>
          <p className="panel-description">Contoh langkah awal untuk mengembangkan kemampuan digital.</p>
          {[
            ["01", "Improve Digital Skills", "Pelajari penggunaan aplikasi digital untuk bisnis."],
            ["02", "Use Digital Bookkeeping", "Mulai mencatat transaksi secara digital."],
            ["03", "Explore Online Marketing", "Manfaatkan media sosial untuk menjangkau pelanggan."]
          ].map(([number, title, description]) => (
            <div className="recommendation-item" key={number}>
              <div className="recommendation-number">{number}</div>
              <div><strong>{title}</strong><p>{description}</p></div>
            </div>
          ))}
          <button className="text-button" onClick={() => setActiveTab("learning")}>
            Explore learning guides <ArrowUpRight size={16} />
          </button>
        </div>
      </section>

      <section className="bottom-banner">
        <div className="banner-icon"><CheckCircle2 size={22} /></div>
        <div>
          <strong>Every business has room to grow.</strong>
          <p>Mulai dengan memahami kebutuhan dan kesiapan teknologi usaha Anda.</p>
        </div>
        <button onClick={() => setActiveTab("assessment")}>Start now <ArrowRight size={16} /></button>
      </section>

      <footer className="page-footer">LARIS © 2026 · Local Analytics and Readiness Intelligence System</footer>
    </div>
  );
}

function AssessmentPage({ onBack, onResult }) {
  const [form, setForm] = useState(initialAssessment);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    const numericFields = [
      "employee_count",
      "digital_skill_score_1_5",
      "internet_quality_score_1_5",
      "device_access_score_1_5",
      "management_support_score_1_5",
      "digital_awareness_score_1_5",
      "digital_trust_score_1_5",
      "monthly_technology_budget_idr",
      "uses_pos",
      "uses_qris",
      "uses_social_media_marketing",
      "uses_ecommerce",
      "uses_digital_bookkeeping"
    ];

    const payload = { ...form };
    numericFields.forEach((field) => {
      payload[field] = Number(payload[field]);
    });

    try {
      const response = await fetch(`${API_BASE_URL}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Assessment failed. Please check your input."
        );
      }

      if (!data.success || !data.result) {
        throw new Error("The server returned an invalid response.");
      }

      setResult(data.result);
      onResult({ ...data.result, assessment_input: payload });
    } catch (err) {
      setError(err.message || "Cannot connect to LARIS API. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="assessment-page">
      <div className="assessment-heading">
        <div>
          <span className="section-kicker">LARIS DIGITAL ASSESSMENT</span>
          <h2>Understand Your Business Readiness</h2>
          <p>Lengkapi informasi usaha untuk menganalisis kesiapan digital dan hambatan adopsi teknologi.</p>
        </div>
        <button className="back-button" onClick={onBack}>← Back to Dashboard</button>
      </div>

      <div className="assessment-notice">
        <ShieldCheck size={19} />
        <span>Penilaian menggunakan skala 1–5 dan model yang saat ini masih menggunakan dataset demonstrasi.</span>
      </div>

      <div className="assessment-layout">
        <form className="assessment-form" onSubmit={handleSubmit}>
          <div className="form-section">
            <div className="form-section-title">
              <span>01</span>
              <div><h3>Business Information</h3><p>Informasi dasar mengenai usaha Anda.</p></div>
            </div>

            <div className="assessment-fields">
              <label className="assessment-field">
                <span>Province</span>
                <select name="province" value={form.province} onChange={handleChange}>
                  {["DKI Jakarta", "Jawa Barat", "Jawa Tengah", "Jawa Timur", "Sumatera Utara", "Banten", "DI Yogyakarta", "Bali", "Sulawesi Selatan", "Kalimantan Timur"].map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>

              <label className="assessment-field">
                <span>Business Sector</span>
                <select name="business_sector" value={form.business_sector} onChange={handleChange}>
                  {["Kuliner", "Fashion", "Kerajinan", "Perdagangan", "Jasa", "Pertanian"].map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>

              <label className="assessment-field">
                <span>Business Scale</span>
                <select name="business_scale" value={form.business_scale} onChange={handleChange}>
                  <option value="Ultra Mikro">Ultra Mikro</option>
                  <option value="Mikro">Mikro</option>
                  <option value="Kecil">Kecil</option>
                </select>
              </label>

              <label className="assessment-field">
                <span>Number of Employees</span>
                <input type="number" name="employee_count" min="1" value={form.employee_count} onChange={handleChange} required />
              </label>

              <label className="assessment-field full-field">
                <span>Monthly Technology Budget (IDR)</span>
                <input type="number" name="monthly_technology_budget_idr" min="0" value={form.monthly_technology_budget_idr} onChange={handleChange} required />
              </label>
            </div>
          </div>

          <div className="form-section">
            <div className="form-section-title">
              <span>02</span>
              <div><h3>Digital Readiness</h3><p>Berikan penilaian dari 1 sampai 5. Angka 1 berarti sangat rendah dan 5 sangat tinggi.</p></div>
            </div>

            <div className="assessment-fields">
              {scoreFields.map((field) => (
                <label className="assessment-field" key={field.name}>
                  <span>{field.label}</span>
                  <select name={field.name} value={form[field.name]} onChange={handleChange}>
                    <option value="1">1 - Very Low</option>
                    <option value="2">2 - Low</option>
                    <option value="3">3 - Moderate</option>
                    <option value="4">4 - High</option>
                    <option value="5">5 - Very High</option>
                  </select>
                </label>
              ))}
            </div>
          </div>

          <div className="form-section">
            <div className="form-section-title">
              <span>03</span>
              <div><h3>Technology Adoption</h3><p>Pilih teknologi yang saat ini sudah digunakan.</p></div>
            </div>

            <div className="adoption-list">
              {adoptionFields.map((field) => (
                <label className="adoption-row" key={field.name}>
                  <span>{field.label}</span>
                  <select name={field.name} value={form[field.name]} onChange={handleChange}>
                    <option value="1">Yes</option>
                    <option value="0">No</option>
                  </select>
                </label>
              ))}
            </div>
          </div>

          {error && <div className="assessment-error">{error}</div>}

          <button className="submit-assessment" type="submit" disabled={loading}>
            {loading ? "Analyzing Business..." : <>Analyze My Business <ArrowRight size={17} /></>}
          </button>
        </form>

        <aside className="assessment-result">
          {!result ? (
            <div className="empty-result">
              <div className="result-empty-icon"><BrainCircuit size={30} /></div>
              <span className="section-kicker">AI ANALYSIS</span>
              <h3>Your Business Analysis</h3>
              <p>Lengkapi formulir di sebelah kiri dan klik Analyze My Business untuk melihat hasil analisis kesiapan digital usaha Anda.</p>
              <div className="empty-result-note"><Lightbulb size={17} />Hasil analisis akan muncul di bagian ini.</div>
            </div>
          ) : (
            <div className="result-content">
              <span className="section-kicker">LARIS ANALYSIS RESULT</span>
              <h3>Your Digital Readiness</h3>
              <div className="result-score">
                <strong>{result.digital_readiness.readiness_score}</strong><span>/100</span>
              </div>
              <div className="result-progress">
                <div style={{ width: `${result.digital_readiness.readiness_score}%` }} />
              </div>
              <span className="result-category">{result.digital_readiness.readiness_category}</span>
              <div className="result-divider" />
              <span className="section-kicker">MAIN BARRIER DETECTED</span>
              <h2 className="result-barrier">{result.main_barrier}</h2>
              <p className="result-probability">Model probability: <strong>{result.model_probability}%</strong></p>
              <div className="result-divider" />
              <h4>Top Predicted Barriers</h4>
              {result.top_barriers.map((item) => (
                <div className="result-barrier-item" key={item.barrier}>
                  <div><span>{item.barrier}</span><strong>{item.probability}%</strong></div>
                  <div className="barrier-progress"><div style={{ width: `${item.probability}%` }} /></div>
                </div>
              ))}
              <div className="result-disclaimer">
                <ShieldCheck size={17} />
                <p>{result.prediction_type === "synthetic_demo" ? "Demo result: predictions use synthetic data and are not validated for real-world SME decisions." : "Prediction generated by the LARIS machine learning model."}</p>
              </div>
              <button className="reset-assessment" onClick={() => setResult(null)}>New Assessment</button>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function AIAnalysisPage({ analysis, setActiveTab }) {
  if (!analysis) {
    return (
      <div className="ai-analysis-page">
        <div className="ai-empty-state">
          <div className="ai-empty-icon"><BrainCircuit size={32} /></div>
          <span className="section-kicker">LARIS MACHINE LEARNING</span>
          <h2>Belum ada hasil analisis</h2>
          <p>Lengkapi Digital Assessment terlebih dahulu. Hasil terbaru akan ditampilkan di halaman ini, termasuk grafik hambatan dan profil enam dimensi kesiapan.</p>
          <button className="primary-button" onClick={() => setActiveTab("assessment")}>
            Mulai Digital Assessment <ArrowRight size={16} />
          </button>
        </div>
      </div>
    );
  }

  const readiness = analysis.digital_readiness;
  const dimensions = getReadinessDimensions(analysis);
  const lowestDimension = dimensions.length
    ? dimensions.reduce((lowest, item) => item.score < lowest.score ? item : lowest)
    : null;

  const radarData = dimensions.map((item) => ({
    dimension: item.dimension,
    score: item.score,
    fullMark: 5
  }));

  const barrierData = (analysis.top_barriers || []).map((item) => ({
    name: item.barrier,
    probability: item.probability
  }));

  const isDemo = analysis.prediction_type === "synthetic_demo";

  return (
    <div className="ai-analysis-page">
      <div className="ai-page-heading">
        <div>
          <span className="section-kicker">LARIS MACHINE LEARNING INSIGHTS</span>
          <h2>AI Analysis</h2>
          <p>Ringkasan hasil prediksi dan profil kesiapan dari assessment terakhir.</p>
        </div>
        <button className="back-button" onClick={() => setActiveTab("assessment")}>
          New Assessment
        </button>
      </div>

      {isDemo && (
        <div className="ai-demo-notice">
          <ShieldCheck size={18} />
          <span>Hasil ini masih menggunakan dataset simulasi. Grafik probabilitas dan insight hanya untuk demonstrasi pipeline, bukan kesimpulan tentang UMKM nyata.</span>
        </div>
      )}

      <div className="ai-summary-grid">
        <div className="ai-summary-card">
          <span>Digital Readiness Score</span>
          <strong>{readiness.readiness_score}<small>/100</small></strong>
          <span className="ai-category-pill">{readiness.readiness_category}</span>
        </div>
        <div className="ai-summary-card">
          <span>Main Predicted Barrier</span>
          <strong className="ai-barrier-title">{analysis.main_barrier}</strong>
          <small>Model probability: {analysis.model_probability}%</small>
        </div>
        <div className="ai-summary-card">
          <span>Model Used</span>
          <strong className="ai-model-name">Logistic Regression</strong>
          <small>Classification · Macro F1 selected model</small>
        </div>
      </div>

      <div className="ai-charts-grid">
        <section className="ai-panel">
          <div className="ai-panel-heading">
            <div>
              <span className="section-kicker">SELF-ASSESSMENT PROFILE</span>
              <h3>Digital Readiness Dimensions</h3>
            </div>
            <ChartNoAxesCombined size={21} />
          </div>
          {radarData.length > 0 ? (
            <>
              <div className="ai-radar-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData} outerRadius="72%">
                    <PolarGrid stroke="#e8e2d7" />
                    <PolarAngleAxis dataKey="dimension" tick={{ fill: "#716b60", fontSize: 10 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 5]} tick={{ fill: "#a29b8e", fontSize: 9 }} />
                    <Radar name="Score" dataKey="score" stroke="#71845b" fill="#71845b" fillOpacity={0.28} />
                    <Tooltip formatter={(value) => [`${value}/5`, "Self-assessment score"]} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
              <p className="ai-chart-note">Radar menunjukkan nilai input self-assessment (1–5). Anggaran menggunakan skor hasil konversi dari budget bulanan.</p>
            </>
          ) : (
            <p>Dimensi assessment tidak tersedia.</p>
          )}
        </section>

        <section className="ai-panel">
          <div className="ai-panel-heading">
            <div>
              <span className="section-kicker">MODEL OUTPUT</span>
              <h3>Top Predicted Barriers</h3>
            </div>
            <Target size={21} />
          </div>
          <div className="ai-bar-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barrierData} layout="vertical" margin={{ top: 5, right: 22, left: 8, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e8e2d7" />
                <XAxis type="number" domain={[0, 100]} tick={{ fill: "#817c70", fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" width={125} tick={{ fill: "#514d44", fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(value) => [`${value}%`, "Model probability"]} />
                <Bar dataKey="probability" fill="#71845b" radius={[0, 6, 6, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="ai-chart-note">Probabilitas merupakan output kelas dari classifier, bukan ukuran dampak atau penyebab hambatan.</p>
        </section>
      </div>

      <section className="ai-panel ai-insight-panel">
        <div className="ai-panel-heading">
          <div>
            <span className="section-kicker">ASSESSMENT INSIGHT</span>
            <h3>Area to Review</h3>
          </div>
          <Lightbulb size={21} />
        </div>

        {lowestDimension ? (
          <div className="ai-insight-content">
            <div className="ai-insight-score">{lowestDimension.score}<small>/5</small></div>
            <div>
              <strong>{lowestDimension.label} memiliki nilai input terendah.</strong>
              <p>{dimensionRecommendations[lowestDimension.label]}</p>
              <small>Ini adalah perbandingan skor jawaban assessment, bukan penjelasan kausal dari model prediksi.</small>
            </div>
          </div>
        ) : (
          <p>Data dimensi belum tersedia.</p>
        )}
      </section>

      <section className="ai-model-note">
        <ShieldCheck size={19} />
        <div>
          <strong>How to interpret this page</strong>
          <p>Digital Readiness Score dihitung dengan rumus berbobot proyek. Main Barrier dan probabilitas berasal dari Logistic Regression. Radar chart menampilkan input assessment, bukan feature importance atau SHAP.</p>
        </div>
      </section>
    </div>
  );
}

function PlaceholderPage({ activeTab, setActiveTab }) {
  const currentPage = navigation.find((item) => item.id === activeTab);
  const title = currentPage?.label || "Settings";

  return (
    <div className="placeholder-page">
      <div className="placeholder-icon"><Sparkles size={30} /></div>
      <span className="section-kicker">LARIS WORKSPACE</span>
      <h2>{title}</h2>
      <p>Halaman ini sedang dalam tahap pengembangan. Fitur ini akan kita hubungkan dengan backend LARIS pada tahap berikutnya.</p>
      <button className="primary-button" onClick={() => setActiveTab("dashboard")}>
        <ArrowRight size={16} /> Kembali ke Dashboard
      </button>
    </div>
  );
}

function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [latestAnalysis, setLatestAnalysis] = useState(null);

  return (
    <div className="app-shell">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        open={sidebarOpen}
        setOpen={setSidebarOpen}
      />

      <main className="main-area">
        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>

          <div className="breadcrumb">
            <span>LARIS</span>
            <span>/</span>
            <strong>
              {navigation.find((item) => item.id === activeTab)?.label || "Settings"}
            </strong>
          </div>

          <div className="topbar-actions">
            <div className="search-box">
              <Search size={17} />
              <input placeholder="Search anything..." />
            </div>
            <button className="notification-button" aria-label="Notifications">
              <Bell size={19} />
              <span />
            </button>
            <div className="topbar-avatar">L</div>
          </div>
        </header>

        {activeTab === "dashboard" ? (
          <Dashboard
            setActiveTab={setActiveTab}
            latestAnalysis={latestAnalysis}
          />
        ) : activeTab === "assessment" ? (
          <AssessmentPage
            onBack={() => setActiveTab("dashboard")}
            onResult={setLatestAnalysis}
          />
        ) : activeTab === "analysis" ? (
          <AIAnalysisPage
            analysis={latestAnalysis}
            setActiveTab={setActiveTab}
          />
        ) : activeTab === "roadmap" ? (
          <GrowthRoadmap
            analysis={latestAnalysis}
            setActiveTab={setActiveTab}
          />
        ) : activeTab === "learning" ? (
          <DigitalLearning />
        ) : activeTab === "explore" ? (
          <ExploreUMKM />
        ) : activeTab === "performance" ? (
          <ModelPerformance />
        ) : (
          <PlaceholderPage
            activeTab={activeTab}
            setActiveTab={setActiveTab}
          />
        )}

      </main>
    </div>
  );
}

export default App;
