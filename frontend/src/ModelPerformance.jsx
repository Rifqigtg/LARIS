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

  const selected = report?.metrics || {};
  const matrix = report?.confusion_matrix;
  const isDemo = report?.dataset_type === "synthetic_demo";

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

          <section className="model-interpretation">
            <ShieldCheck size={19} />
            <div>
              <strong>Catatan interpretasi dan validitas</strong>
              <p>
                Evaluasi saat ini menggunakan satu pembagian train-test 80:20
                dengan random state 42. Label target pada dataset demo dibuat
                berdasarkan aturan simulasi. Karena itu, skor yang sangat tinggi
                dapat mencerminkan pola label buatan dan tidak boleh ditafsirkan
                sebagai akurasi pada populasi UMKM sebenarnya. Validasi lebih
                lanjut memerlukan data nyata dengan label yang dikumpulkan dan
                diperiksa secara independen.
              </p>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
