import { useMemo, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Lightbulb,
  Route,
  ShieldCheck,
  Target
} from "lucide-react";
import "./GrowthRoadmap.css";

const barrierPlans = {
  "Keterampilan Digital": {
    focus: "Meningkatkan keterampilan digital",
    intro: "Bangun kemampuan dasar yang langsung berguna untuk kegiatan operasional dan pemasaran usaha.",
    tasks: [
      {
        title: "Pilih dua aktivitas usaha yang ingin dibuat lebih digital",
        detail: "Contoh: pencatatan transaksi, pengelolaan pesanan, atau membalas pertanyaan pelanggan.",
        metric: "Dua aktivitas sudah dipilih"
      },
      {
        title: "Pelajari dan praktikkan satu alat digital",
        detail: "Coba aplikasi kasir, spreadsheet sederhana, atau fitur bisnis di media sosial. Mulai dari versi gratis bila tersedia.",
        metric: "Satu alat sudah dicoba"
      },
      {
        title: "Buat rutinitas latihan mingguan",
        detail: "Sisihkan waktu untuk mengulang penggunaan alat dan catat bagian yang masih membingungkan.",
        metric: "Jadwal latihan dibuat"
      }
    ]
  },
  "Infrastruktur Internet": {
    focus: "Memperbaiki akses dan kualitas internet",
    intro: "Pastikan koneksi yang digunakan cukup stabil dan sesuai kebutuhan digital usaha.",
    tasks: [
      {
        title: "Catat lokasi dan waktu koneksi sering bermasalah",
        detail: "Periksa area transaksi, tempat produksi, dan jam operasional yang membutuhkan internet.",
        metric: "Catatan masalah koneksi tersedia"
      },
      {
        title: "Bandingkan pilihan koneksi yang tersedia",
        detail: "Bandingkan jangkauan, kestabilan, kuota, dan biaya beberapa penyedia di lokasi usaha.",
        metric: "Pilihan koneksi dibandingkan"
      },
      {
        title: "Uji koneksi pada aktivitas usaha",
        detail: "Coba transaksi digital atau unggah konten pada jam sibuk dan evaluasi apakah koneksi memadai.",
        metric: "Hasil uji koneksi dicatat"
      }
    ]
  },
  "Akses Perangkat": {
    focus: "Meningkatkan akses perangkat usaha",
    intro: "Identifikasi perangkat yang paling dibutuhkan sebelum mengeluarkan biaya untuk teknologi baru.",
    tasks: [
      {
        title: "Daftar perangkat yang tersedia dan kondisinya",
        detail: "Catat ponsel, komputer, printer, atau perangkat lain yang bisa digunakan untuk operasional.",
        metric: "Inventaris perangkat dibuat"
      },
      {
        title: "Tentukan satu kebutuhan perangkat prioritas",
        detail: "Pilih berdasarkan kebutuhan nyata, misalnya perangkat untuk kasir atau pencatatan stok.",
        metric: "Satu kebutuhan prioritas dipilih"
      },
      {
        title: "Bandingkan opsi biaya rendah",
        detail: "Evaluasi penggunaan perangkat yang sudah ada, perangkat bersama, atau pembelian bertahap.",
        metric: "Opsi dan biayanya dicatat"
      }
    ]
  },
  "Dukungan Manajemen": {
    focus: "Memperkuat dukungan pengelolaan usaha",
    intro: "Buat tanggung jawab dan waktu yang jelas agar perubahan digital dapat dijalankan secara konsisten.",
    tasks: [
      {
        title: "Tentukan penanggung jawab penggunaan teknologi",
        detail: "Pilih pemilik atau anggota tim yang akan mencoba dan memantau alat digital.",
        metric: "Penanggung jawab ditentukan"
      },
      {
        title: "Tetapkan satu target digital yang realistis",
        detail: "Contoh: semua transaksi harian dicatat atau katalog produk diperbarui secara rutin.",
        metric: "Target sederhana disepakati"
      },
      {
        title: "Lakukan evaluasi singkat bersama tim",
        detail: "Bahas apa yang berhasil, kesulitan yang muncul, dan bantuan yang masih dibutuhkan.",
        metric: "Evaluasi pertama dilakukan"
      }
    ]
  },
  "Kesadaran Teknologi": {
    focus: "Memahami peluang teknologi untuk usaha",
    intro: "Hubungkan pilihan teknologi dengan masalah bisnis yang benar-benar ingin diselesaikan.",
    tasks: [
      {
        title: "Petakan proses usaha yang paling menyita waktu",
        detail: "Periksa proses pemesanan, promosi, pembayaran, stok, atau pencatatan keuangan.",
        metric: "Satu proses prioritas dipilih"
      },
      {
        title: "Cari dua contoh solusi digital yang relevan",
        detail: "Bandingkan fungsi, kemudahan penggunaan, biaya, dan kesesuaiannya dengan proses tersebut.",
        metric: "Dua solusi dibandingkan"
      },
      {
        title: "Uji satu solusi dalam skala kecil",
        detail: "Coba pada sebagian aktivitas atau periode singkat sebelum digunakan lebih luas.",
        metric: "Uji coba dan catatan tersedia"
      }
    ]
  },
  "Keterbatasan Finansial": {
    focus: "Mengelola biaya adopsi teknologi",
    intro: "Mulai dari solusi berbiaya rendah dan pastikan manfaatnya sesuai dengan kemampuan keuangan usaha.",
    tasks: [
      {
        title: "Tetapkan batas anggaran teknologi bulanan",
        detail: "Pisahkan kebutuhan wajib dari fitur tambahan dan hindari komitmen biaya sebelum uji coba.",
        metric: "Batas anggaran ditetapkan"
      },
      {
        title: "Cari alat gratis atau paket awal",
        detail: "Bandingkan fitur gratis, masa percobaan, biaya berlangganan, dan kemungkinan biaya tambahan.",
        metric: "Alternatif biaya rendah ditemukan"
      },
      {
        title: "Hitung manfaat dan biaya sebelum berlangganan",
        detail: "Catat waktu yang dihemat, potensi kesalahan yang berkurang, dan biaya rutin yang muncul.",
        metric: "Perbandingan manfaat-biaya dibuat"
      }
    ]
  }
};

const fallbackPlan = {
  focus: "Mengembangkan kesiapan digital secara bertahap",
  intro: "Gunakan hasil assessment sebagai titik awal untuk memilih perubahan kecil yang relevan.",
  tasks: [
    {
      title: "Tinjau proses bisnis saat ini",
      detail: "Identifikasi proses yang paling membutuhkan dukungan teknologi.",
      metric: "Satu proses prioritas dipilih"
    },
    {
      title: "Bandingkan solusi digital yang relevan",
      detail: "Pertimbangkan kemudahan, biaya, keamanan, dan kebutuhan usaha.",
      metric: "Solusi potensial dibandingkan"
    },
    {
      title: "Uji satu perubahan dalam skala kecil",
      detail: "Evaluasi hasil sebelum menerapkan perubahan ke seluruh usaha.",
      metric: "Hasil uji coba dicatat"
    }
  ]
};

const phases = [
  { label: "Minggu 1", period: "Hari 1–7", description: "Pahami kebutuhan dan pilih langkah pertama." },
  { label: "Minggu 2", period: "Hari 8–14", description: "Mulai uji solusi digital dalam skala kecil." },
  { label: "Minggu 3–4", period: "Hari 15–30", description: "Evaluasi hasil dan tentukan langkah berikutnya." }
];

function findLowestDimension(analysis) {
  const input = analysis?.assessment_input;
  const budgetScore = analysis?.digital_readiness?.budget_score;

  if (!input || budgetScore == null) return null;

  const dimensions = [
    { label: "Keterampilan Digital", score: Number(input.digital_skill_score_1_5) },
    { label: "Kualitas Internet", score: Number(input.internet_quality_score_1_5) },
    { label: "Akses Perangkat", score: Number(input.device_access_score_1_5) },
    { label: "Dukungan Manajemen", score: Number(input.management_support_score_1_5) },
    { label: "Kesadaran Teknologi", score: Number(input.digital_awareness_score_1_5) },
    { label: "Anggaran Teknologi", score: Number(budgetScore) }
  ];

  return dimensions.reduce((lowest, current) =>
    current.score < lowest.score ? current : lowest
  );
}

export default function GrowthRoadmap({ analysis, setActiveTab }) {
  const [completed, setCompleted] = useState({});

  const mainBarrier = analysis?.main_barrier;
  const plan = useMemo(
    () => barrierPlans[mainBarrier] || fallbackPlan,
    [mainBarrier]
  );

  const lowest = findLowestDimension(analysis);
  const taskCount = plan.tasks.length;
  const completedCount = Object.values(completed).filter(Boolean).length;
  const progress = taskCount > 0 ? Math.round((completedCount / taskCount) * 100) : 0;

  function toggleTask(index) {
    setCompleted((previous) => ({
      ...previous,
      [index]: !previous[index]
    }));
  }

  if (!analysis) {
    return (
      <div className="growth-roadmap-page">
        <div className="roadmap-empty">
          <div className="roadmap-empty-icon"><Route size={30} /></div>
          <span className="section-kicker">LARIS DIGITAL GROWTH</span>
          <h2>Roadmap belum tersedia</h2>
          <p>
            Lakukan Digital Assessment terlebih dahulu. LARIS akan menyusun
            rencana tindakan berdasarkan hasil assessment terakhir.
          </p>
          <button
            className="primary-button"
            onClick={() => setActiveTab("assessment")}
          >
            Mulai Digital Assessment <ArrowRight size={16} />
          </button>
        </div>
      </div>
    );
  }

  const isDemo = analysis.prediction_type === "synthetic_demo";

  return (
    <div className="growth-roadmap-page">
      <div className="roadmap-heading">
        <div>
          <span className="section-kicker">LARIS DIGITAL GROWTH PLAN</span>
          <h2>Your Digital Growth Roadmap</h2>
          <p>
            Rencana tindakan 30 hari yang disusun dari hasil assessment
            terakhir sebagai panduan awal pengembangan usaha.
          </p>
        </div>
        <button className="back-button" onClick={() => setActiveTab("assessment")}>
          New Assessment
        </button>
      </div>

      {isDemo && (
        <div className="roadmap-demo-notice">
          <ShieldCheck size={18} />
          <span>
            Rekomendasi ini dibuat dengan aturan sederhana berdasarkan label
            hambatan dan jawaban assessment pada dataset demonstrasi. Tinjau
            kembali kesesuaiannya sebelum diterapkan pada usaha nyata.
          </span>
        </div>
      )}

      <section className="roadmap-focus-card">
        <div className="roadmap-focus-icon"><Target size={23} /></div>
        <div className="roadmap-focus-copy">
          <span>PRIORITY AREA</span>
          <h3>{plan.focus}</h3>
          <p>{plan.intro}</p>
          {lowest && (
            <small>
              Nilai input terendah: {lowest.label} ({lowest.score}/5).
            </small>
          )}
        </div>
        <div className="roadmap-score">
          <strong>{analysis.digital_readiness.readiness_score}</strong>
          <span>Readiness score / 100</span>
        </div>
      </section>

      <section className="roadmap-progress-card">
        <div className="roadmap-progress-heading">
          <div>
            <span className="section-kicker">YOUR ACTION CHECKLIST</span>
            <h3>30-Day Action Plan</h3>
          </div>
          <strong>{completedCount}/{taskCount} completed</strong>
        </div>
        <div className="roadmap-progress-track">
          <div style={{ width: `${progress}%` }} />
        </div>
        <p>{progress}% of the suggested actions marked complete. Checklist ini hanya tersimpan selama halaman masih aktif.</p>
      </section>

      <div className="roadmap-phase-list">
        {phases.map((phase, index) => {
          const task = plan.tasks[index];
          const isCompleted = Boolean(completed[index]);

          return (
            <section className={`roadmap-phase ${isCompleted ? "is-complete" : ""}`} key={phase.label}>
              <div className="roadmap-phase-marker">
                {isCompleted ? <CheckCircle2 size={22} /> : <Circle size={22} />}
              </div>
              <div className="roadmap-phase-card">
                <div className="roadmap-phase-top">
                  <div>
                    <span className="roadmap-phase-period">{phase.period}</span>
                    <h3>{phase.label}</h3>
                    <p>{phase.description}</p>
                  </div>
                  <CalendarDays size={20} />
                </div>

                <div className="roadmap-task">
                  <div>
                    <span className="roadmap-task-label">ACTION {String(index + 1).padStart(2, "0")}</span>
                    <h4>{task.title}</h4>
                    <p>{task.detail}</p>
                    <small><ClipboardCheck size={13} /> Success indicator: {task.metric}</small>
                  </div>
                  <button
                    className={`roadmap-complete-button ${isCompleted ? "completed" : ""}`}
                    onClick={() => toggleTask(index)}
                  >
                    {isCompleted ? <CheckCircle2 size={15} /> : <Circle size={15} />}
                    {isCompleted ? "Completed" : "Mark complete"}
                  </button>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      <section className="roadmap-caution">
        <Lightbulb size={19} />
        <div>
          <strong>Keep the plan realistic</strong>
          <p>
            Pilih langkah yang sesuai dengan kapasitas, biaya, dan kebutuhan
            usaha. Roadmap ini adalah panduan rule-based, bukan jaminan
            peningkatan penjualan atau hasil bisnis tertentu.
          </p>
        </div>
      </section>
    </div>
  );
}
