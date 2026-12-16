import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  BrainCircuit,
  CheckCircle2,
  RefreshCw,
  ShieldCheck,
  Target
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts";
import "./ModelPerformance.css";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

function formatPercent(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "—";
  return `${(number * 100).toFixed(1)}%`;
}

function MetricCard({ label, value, description, icon: Icon, tone }) {
  return (
    <article className="model-metric-card">
      <div className={`model-metric-icon ${tone}`}>
        <Icon size={19} />
      </div>
      <span>{label}</span>
      <strong>{formatPercent(value)}</strong>
      <small>{description}</small>
    </article>
  );
}

export default function ModelPerformance() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedK, setSelectedK] = useState(5);
  const selected = report?.metrics || {};
  const matrix = report?.confusion_matrix;
  const isDemo = report?.dataset_type === "synthetic_demo";
  const tuning = report?.hyperparameter_tuning;
const tuningResults = tuning?.results || [];

const tuningComparisonData = useMemo(() => {
  const modelNames = [
    "Logistic Regression",
    "Random Forest",
    "Decision Tree"
  ];

  return modelNames.map((model) => {
    const baseline = tuningResults.find(
      (item) => item.model === model && item.version === "Baseline"
    );

    const tuned = tuningResults.find(
      (item) => item.model === model && item.version === "Tuned"
    );

    return {
      model,
      Baseline: baseline ? baseline.f1_macro * 100 : 0,
      Tuned: tuned ? tuned.f1_macro * 100 : 0
    };
  });
}, [tuningResults]);
  const cvSummary = report?.cross_validation?.summary || [];
const cvFolds = report?.cross_validation?.folds || [];

const selectedCvSummary = cvSummary.filter(
  (item) => Number(item.k) === selectedK
);

const selectedCvFolds = cvFolds.filter(
  (item) => Number(item.k) === selectedK
);

const cvChartData = selectedCvSummary.map((item) => ({
  model: item.model,
  Accuracy: Number(item.accuracy_mean) * 100,
  "Macro F1": Number(item.f1_macro_mean) * 100
}));

  async function loadPerformance(signal) {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE_URL}/model-performance`, {
        method: "GET",
        headers: { Accept: "application/json" },
        signal
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Tidak dapat mengambil data performa model."
        );
      }

      setReport(data);
    } catch (err) {
      if (err.name !== "AbortError") {
        setError(
          err.message ||
          "Tidak dapat terhubung ke backend LARIS."
        );
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    loadPerformance(controller.signal);
    return () => controller.abort();
  }, []);

  const chartData = useMemo(() => {
    if (!report?.models) return [];

    return report.models.map((model) => ({
      model: model.model,
      Accuracy: Number(model.accuracy) * 100,
      Precision: Number(model.precision) * 100,
      Recall: Number(model.recall) * 100,
      "F1 Score": Number(model.f1_score) * 100
    }));
  }, [report]);

  return (
    <div className="model-performance-page">
      <div className="model-performance-heading">
        <div>
          <span className="section-kicker">LARIS MODEL EVALUATION</span>
          <h2>Model Performance</h2>
          <p>
            Evaluasi dan perbandingan algoritma yang digunakan untuk
            memprediksi hambatan adopsi teknologi UMKM.
          </p>
        </div>

        <button
          className="model-refresh-button"
          onClick={() => loadPerformance()}
          disabled={loading}
        >
          <RefreshCw size={15} className={loading ? "model-spinning" : ""} />
          Refresh data
        </button>
      </div>

      {loading && (
        <div className="model-state-card">
          <RefreshCw size={22} className="model-spinning" />
          <strong>Memuat hasil evaluasi model...</strong>
          <p>LARIS sedang mengambil hasil training dari backend.</p>
        </div>
      )}

      {!loading && error && (
        <div className="model-state-card model-error-state">
          <AlertTriangle size={23} />
          <strong>Data performa belum dapat dimuat</strong>
          <p>{error}</p>
          <p>
            Pastikan backend FastAPI aktif dan endpoint
            <code> /model-performance </code>
            sudah ditambahkan.
          </p>
          <button className="model-retry-button" onClick={() => loadPerformance()}>
            Coba lagi
          </button>
        </div>
      )}

      {!loading && report && (
        <>
          {isDemo && (
            <div className="model-demo-notice">
              <AlertTriangle size={18} />
              <p>
                Dataset yang digunakan masih sintetis. Metrik ini hanya
                menggambarkan kemampuan model mempelajari pola pada data
                simulasi, bukan bukti performa pada UMKM nyata.
              </p>
            </div>
          )}

          <section className="model-selected-card">
            <div className="model-selected-icon">
              <BrainCircuit size={24} />
            </div>
            <div className="model-selected-copy">
              <span>SELECTED MODEL</span>
              <h3>{report.selected_model || "Model belum diketahui"}</h3>
              <p>
                Dipilih berdasarkan {report.selection_metric || "metrik evaluasi"}
                {" "}pada data pengujian.
              </p>
            </div>
            <div className="model-selected-status">
              <CheckCircle2 size={16} />
              Model tersimpan
            </div>
          </section>

          <section className="model-metrics-grid">
            <MetricCard
              label="Accuracy"
              value={selected.accuracy}
              description="Prediksi benar dari seluruh data uji"
              icon={Target}
              tone="sage"
            />
            <MetricCard
              label="Precision (Macro)"
              value={selected.precision}
              description="Ketepatan prediksi rata-rata antar kelas"
              icon={CheckCircle2}
              tone="sand"
            />
            <MetricCard
              label="Recall (Macro)"
              value={selected.recall}
              description="Kemampuan menemukan anggota tiap kelas"
              icon={Activity}
              tone="terracotta"
            />
            <MetricCard
              label="F1 Score (Macro)"
              value={selected.f1_score}
              description="Ringkasan precision dan recall per kelas"
              icon={BrainCircuit}
              tone="brown"
            />
          </section>

          <section className="model-panel">
            <div className="model-panel-heading">
              <div>
                <span className="section-kicker">ALGORITHM COMPARISON</span>
                <h3>Perbandingan Tiga Algoritma</h3>
                <p>Nilai ditampilkan dalam persentase berdasarkan file evaluasi training.</p>
              </div>
            </div>

            <div className="model-chart-area">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 10, right: 15, left: 0, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e9e4da" />
                  <XAxis
                    dataKey="model"
                    tick={{ fill: "#716b60", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fill: "#918a7e", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(value) => `${value}%`}
                  />
                  <Tooltip formatter={(value) => [`${Number(value).toFixed(1)}%`]} />
                  <Legend />
                  <Bar dataKey="Accuracy" fill="#71845b" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="F1 Score" fill="#c87952" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="model-table-wrap">
              <table className="model-comparison-table">
                <thead>
                  <tr>
                    <th>Algorithm</th>
                    <th>Accuracy</th>
                    <th>Precision</th>
                    <th>Recall</th>
                    <th>F1 Score</th>
                  </tr>
                </thead>
                <tbody>
                  {report.models.map((model) => (
                    <tr
                      key={model.model}
                      className={model.model === report.selected_model ? "selected-model-row" : ""}
                    >
                      <td>
                        <strong>{model.model}</strong>
                        {model.model === report.selected_model && (
                          <span className="model-best-tag">Selected</span>
                        )}
                      </td>
                      <td>{formatPercent(model.accuracy)}</td>
                      <td>{formatPercent(model.precision)}</td>
                      <td>{formatPercent(model.recall)}</td>
                      <td>{formatPercent(model.f1_score)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>


{cvSummary.length > 0 && (
  <section className="model-panel">

    <div className="model-panel-heading">
      <div>
        <span className="section-kicker">
          CROSS VALIDATION RESULTS
        </span>
        <h3>5-Fold vs 10-Fold Cross Validation</h3>
        <p>
          Perbandingan performa model menggunakan Stratified K-Fold.
        </p>
      </div>
    </div>

    <div className="cv-k-selector">
      <button
        type="button"
        className={`cv-k-button ${selectedK === 5 ? "active" : ""}`}
        onClick={() => setSelectedK(5)}
      >
        K = 5
      </button>

      <button
        type="button"
        className={`cv-k-button ${selectedK === 10 ? "active" : ""}`}
        onClick={() => setSelectedK(10)}
      >
        K = 10
      </button>
    </div>

    <div className="model-chart-area">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={cvChartData}
          margin={{ top: 10, right: 15, left: 0, bottom: 5 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="#e9e4da"
          />

          <XAxis dataKey="model" />

          <YAxis
            domain={[0, 100]}
            tickFormatter={(value) => `${value}%`}
          />

          <Tooltip
            formatter={(value) => [
              `${Number(value).toFixed(2)}%`
            ]}
          />

          <Legend />

          <Bar
            dataKey="Accuracy"
            fill="#71845b"
            radius={[5, 5, 0, 0]}
          />

          <Bar
            dataKey="Macro F1"
            fill="#c87952"
            radius={[5, 5, 0, 0]}
          />

        </BarChart>
      </ResponsiveContainer>
    </div>

    <div className="model-table-wrap">
      <table className="model-comparison-table">
        <thead>
          <tr>
            <th>Model</th>
            <th>Accuracy Mean ± Std</th>
            <th>Precision</th>
            <th>Recall</th>
            <th>Macro F1 Mean ± Std</th>
          </tr>
        </thead>

        <tbody>
          {selectedCvSummary.map((item) => (
            <tr key={`${item.model}-${item.k}`}>
              <td><strong>{item.model}</strong></td>

              <td>
                {formatPercent(item.accuracy_mean)}
                {" ± "}
                {formatPercent(item.accuracy_std)}
              </td>

              <td>{formatPercent(item.precision_macro_mean)}</td>

              <td>{formatPercent(item.recall_macro_mean)}</td>

              <td>
                <strong>
                  {formatPercent(item.f1_macro_mean)}
                </strong>
                {" ± "}
                {formatPercent(item.f1_macro_std)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>

    <div className="model-table-wrap cv-fold-table">
      <h4>Detailed Fold Results — K={selectedK}</h4>

      <table className="model-comparison-table">
        <thead>
          <tr>
            <th>Model</th>
            <th>Fold</th>
            <th>Accuracy</th>
            <th>Precision</th>
            <th>Recall</th>
            <th>Macro F1</th>
          </tr>
        </thead>

        <tbody>
          {selectedCvFolds.map((item) => (
            <tr key={`${item.model}-${item.k}-${item.fold}`}>
              <td>{item.model}</td>
              <td>{item.fold}</td>
              <td>{formatPercent(item.accuracy)}</td>
              <td>{formatPercent(item.precision_macro)}</td>
              <td>{formatPercent(item.recall_macro)}</td>
              <td>{formatPercent(item.f1_macro)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>

    <p className="cv-note">
      Mean represents the average score across folds.
      Standard deviation (Std) indicates variation between folds.
      Higher mean and lower standard deviation generally indicate
      stronger and more consistent performance.
    </p>

  </section>
)}

          <section className="model-panel">
            <div className="model-panel-heading">
              <div>
                <span className="section-kicker">CLASSIFICATION RESULTS</span>
                <h3>Confusion Matrix</h3>
                <p>
                  Baris menunjukkan label aktual dan kolom menunjukkan hasil prediksi.
                </p>
              </div>
            </div>

            {matrix?.labels?.length ? (
              <div className="model-confusion-wrap">
                <table className="model-confusion-table">
                  <thead>
                    <tr>
                      <th>Actual ↓ / Predicted →</th>
                      {matrix.labels.map((label) => <th key={label}>{label}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {matrix.values.map((row, rowIndex) => (
                      <tr key={matrix.labels[rowIndex]}>
                        <th>{matrix.labels[rowIndex]}</th>
                        {row.map((value, colIndex) => (
                          <td
                            key={`${rowIndex}-${colIndex}`}
                            className={rowIndex === colIndex ? "matrix-correct" : "matrix-other"}
                          >
                            {value}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="model-no-matrix">Confusion matrix belum tersedia.</p>
            )}
          </section>
{tuning?.available && (
  <section className="hp-section">
    <div className="hp-heading">
      <span className="section-kicker">MODEL OPTIMIZATION</span>
      <h3>Hyperparameter Tuning</h3>
      <p>
        Optimasi parameter menggunakan GridSearchCV
        dengan Stratified 5-Fold Cross Validation.
      </p>
    </div>

    <div className="hp-summary">
      <div className="hp-card">
        <span>Best Tuned Model</span>
        <strong>{tuning.selected_model}</strong>
      </div>

      <div className="hp-card">
        <span>Best CV Macro F1</span>
        <strong>
          {formatPercent(tuning.selected_cv_macro_f1)}
        </strong>
      </div>

      <div className="hp-card">
        <span>Optimization Method</span>
        <strong>{tuning.tuning_method}</strong>
      </div>

      <div className="hp-card">
        <span>Cross Validation</span>
        <strong>{tuning.cv_folds}-Fold</strong>
      </div>
    </div>

    <div className="hp-subheading">
      <h4>Baseline vs Tuned Macro F1</h4>
      <p>Perbandingan performa pada held-out test dataset.</p>
    </div>

    <div className="hp-chart">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={tuningComparisonData}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="model" tick={{ fontSize: 10 }} />
          <YAxis
            domain={[0, 100]}
            tickFormatter={(value) => `${value}%`}
          />
          <Tooltip
            formatter={(value) => `${Number(value).toFixed(2)}%`}
          />
          <Legend />
          <Bar
            dataKey="Baseline"
            fill="#a9a18f"
            radius={[5, 5, 0, 0]}
          />
          <Bar
            dataKey="Tuned"
            fill="#71845b"
            radius={[5, 5, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>

    <div className="hp-subheading">
      <h4>Detailed Tuning Results</h4>
      <p>Perbandingan enam hasil eksperimen model.</p>
    </div>

    <div className="hp-table-wrap">
      <table className="hp-table">
        <thead>
          <tr>
            <th>Algorithm</th>
            <th>Version</th>
            <th>CV Macro F1</th>
            <th>Accuracy</th>
            <th>Precision</th>
            <th>Recall</th>
            <th>Test Macro F1</th>
          </tr>
        </thead>

        <tbody>
          {tuningResults.map((item, index) => (
            <tr key={`${item.model}-${item.version}-${index}`}>
              <td>{item.model}</td>
              <td>
                <span className={item.version === "Tuned" ? "hp-tuned" : "hp-baseline"}>
                  {item.version}
                </span>
              </td>
              <td>
                {item.cv_macro_f1 == null
                  ? "—"
                  : formatPercent(item.cv_macro_f1)}
              </td>
              <td>{formatPercent(item.accuracy)}</td>
              <td>{formatPercent(item.precision_macro)}</td>
              <td>{formatPercent(item.recall_macro)}</td>
              <td><strong>{formatPercent(item.f1_macro)}</strong></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>

    <div className="hp-parameters">
      <h4>Best Parameters by Model</h4>

      {tuningResults
        .filter((item) => item.version === "Tuned")
        .map((item) => (
          <div className="hp-parameter-card" key={item.model}>
            <strong>{item.model}</strong>
            <pre>
              {JSON.stringify(item.best_parameters, null, 2)}
            </pre>
          </div>
        ))}
    </div>

    <div className="hp-note">
      <ShieldCheck size={18} />
      <p>
        {tuning.warning}
        {" "}Model produksi tidak diubah oleh eksperimen tuning ini.
      </p>
    </div>
  </section>
)}

          <section className="model-interpretation">
            <ShieldCheck size={19} />
            <div>
              <strong>Catatan interpretasi dan validitas</strong>
              <p>
                Evaluasi mencakup Stratified 5-Fold dan 10-Fold Cross
                Validation pada 80% data training, serta pengujian
                terpisah menggunakan 20% held-out testing.
                Dataset yang digunakan masih berupa data sintetis,
                sehingga hasil evaluasi hanya menunjukkan kemampuan
                model mempelajari pola pada data simulasi dan bukan
                bukti performa pada populasi UMKM sebenarnya.
                Pengujian lebih lanjut memerlukan data nyata dengan
                label yang dikumpulkan secara independen.
              </p>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
