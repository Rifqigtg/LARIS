import { useMemo, useState } from "react";
import {
  BookOpen,
  Search,
  CreditCard,
  Megaphone,
  Calculator,
  ShoppingBag,
  ShieldCheck,
  Clock3,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Circle,
  GraduationCap,
  Lightbulb
} from "lucide-react";
import "./DigitalLearning.css";

const guides = [
  {
    id: "qris",
    category: "Pembayaran",
    title: "Memulai Pembayaran Digital",
    summary: "Kenali cara menerima pembayaran digital dan menyiapkan proses transaksi yang rapi.",
    duration: "10 menit",
    level: "Pemula",
    icon: CreditCard,
    color: "sage",
    outcomes: [
      "Memahami alur pembayaran digital",
      "Menyiapkan informasi pembayaran untuk pelanggan",
      "Mencocokkan transaksi dengan catatan penjualan"
    ],
    steps: [
      {
        title: "Petakan kebutuhan pembayaran",
        detail: "Catat metode pembayaran yang saat ini diterima pelanggan dan kendala yang sering muncul."
      },
      {
        title: "Pilih penyedia yang sesuai",
        detail: "Bandingkan biaya, syarat, dukungan, keamanan, dan kemudahan pencairan dari penyedia resmi."
      },
      {
        title: "Uji proses transaksi",
        detail: "Lakukan uji transaksi sesuai prosedur penyedia. Pastikan staf tahu cara memeriksa status transaksi."
      },
      {
        title: "Rekonsiliasi secara rutin",
        detail: "Cocokkan catatan penjualan, bukti transaksi, dan dana yang diterima. Jangan hanya mengandalkan tangkapan layar pelanggan."
      }
    ],
    reminder: "Periksa ketentuan dan biaya terbaru langsung pada penyedia pembayaran resmi sebelum mendaftar."
  },
  {
    id: "social",
    category: "Pemasaran",
    title: "Membangun Kehadiran di Media Sosial",
    summary: "Susun profil bisnis, konten sederhana, dan jadwal posting yang realistis.",
    duration: "15 menit",
    level: "Pemula",
    icon: Megaphone,
    color: "terracotta",
    outcomes: [
      "Menyusun profil usaha yang mudah dipahami",
      "Membuat ide konten yang relevan",
      "Menentukan jadwal publikasi yang konsisten"
    ],
    steps: [
      {
        title: "Rapikan profil bisnis",
        detail: "Gunakan nama usaha yang konsisten, deskripsi singkat, lokasi umum, jam operasional, dan cara pemesanan."
      },
      {
        title: "Siapkan foto produk yang jelas",
        detail: "Gunakan pencahayaan cukup, latar sederhana, dan tampilkan produk sesuai kondisi sebenarnya."
      },
      {
        title: "Buat tiga kelompok konten",
        detail: "Coba konten produk, proses di balik usaha, serta informasi praktis seperti menu, ukuran, atau cara memesan."
      },
      {
        title: "Evaluasi respons pelanggan",
        detail: "Catat pertanyaan, pesan masuk, dan jenis konten yang paling membantu pelanggan mengambil keputusan."
      }
    ],
    reminder: "Jangan membeli pengikut atau menjanjikan hasil penjualan tertentu. Evaluasi berdasarkan respons pelanggan yang nyata."
  },
  {
    id: "bookkeeping",
    category: "Operasional",
    title: "Pembukuan Digital Sederhana",
    summary: "Mulai mencatat pemasukan, pengeluaran, dan saldo usaha secara teratur.",
    duration: "12 menit",
    level: "Pemula",
    icon: Calculator,
    color: "sand",
    outcomes: [
      "Memisahkan uang usaha dan pribadi",
      "Mencatat transaksi harian",
      "Meninjau arus kas sederhana"
    ],
    steps: [
      {
        title: "Pisahkan transaksi usaha",
        detail: "Gunakan rekening, dompet, atau pencatatan terpisah agar transaksi usaha tidak tercampur dengan kebutuhan pribadi."
      },
      {
        title: "Buat kolom pencatatan",
        detail: "Mulai dengan tanggal, keterangan, kategori, pemasukan, pengeluaran, dan saldo."
      },
      {
        title: "Simpan bukti transaksi",
        detail: "Simpan nota atau bukti digital dengan penamaan dan pengelompokan yang mudah dicari."
      },
      {
        title: "Tinjau catatan setiap minggu",
        detail: "Periksa transaksi yang belum tercatat, pengeluaran terbesar, dan saldo kas."
      }
    ],
    reminder: "Panduan ini merupakan pengantar pencatatan, bukan pengganti nasihat akuntansi atau perpajakan."
  },
  {
    id: "marketplace",
    category: "Penjualan Online",
    title: "Menyiapkan Katalog Marketplace",
    summary: "Pelajari dasar foto produk, deskripsi, stok, dan pengelolaan pesanan online.",
    duration: "15 menit",
    level: "Menengah",
    icon: ShoppingBag,
    color: "sage",
    outcomes: [
      "Membuat informasi produk yang konsisten",
      "Menjaga kesesuaian stok dan katalog",
      "Mengelola pertanyaan dan pesanan"
    ],
    steps: [
      {
        title: "Pilih produk untuk katalog awal",
        detail: "Mulai dari produk yang paling siap dijual, memiliki stok jelas, dan mudah dipenuhi."
      },
      {
        title: "Siapkan foto serta deskripsi",
        detail: "Cantumkan nama, variasi, ukuran, bahan atau komposisi yang relevan, harga, dan informasi penting lain."
      },
      {
        title: "Atur stok dan waktu pemrosesan",
        detail: "Pastikan jumlah stok dan estimasi penanganan pesanan realistis."
      },
      {
        title: "Buat alur penanganan pesanan",
        detail: "Tentukan siapa yang memeriksa pesanan, menyiapkan produk, mengemas, dan memberi pembaruan kepada pelanggan."
      }
    ],
    reminder: "Pelajari biaya, kebijakan penjual, dan aturan produk pada marketplace yang dipilih sebelum mulai berjualan."
  },
  {
    id: "security",
    category: "Keamanan",
    title: "Melindungi Akun dan Data Usaha",
    summary: "Terapkan kebiasaan keamanan dasar untuk akun bisnis dan informasi pelanggan.",
    duration: "10 menit",
    level: "Pemula",
    icon: ShieldCheck,
    color: "terracotta",
    outcomes: [
      "Mengenali risiko kata sandi lemah",
      "Mengaktifkan perlindungan akun",
      "Membuat kebiasaan pencadangan data"
    ],
    steps: [
      {
        title: "Gunakan kata sandi unik",
        detail: "Buat kata sandi berbeda untuk tiap akun penting dan jangan membagikannya melalui pesan."
      },
      {
        title: "Aktifkan autentikasi tambahan",
        detail: "Gunakan autentikasi dua faktor jika tersedia, dan simpan kode pemulihan di tempat aman."
      },
      {
        title: "Waspadai tautan dan permintaan kode",
        detail: "Jangan berikan OTP, PIN, atau kode pemulihan kepada siapa pun. Periksa alamat pengirim dan situs."
      },
      {
        title: "Cadangkan data penting",
        detail: "Simpan salinan daftar produk, transaksi, dan dokumen usaha di lokasi aman dengan akses terbatas."
      }
    ],
    reminder: "Jangan menyimpan kata sandi, PIN, atau OTP dalam lembar kerja bersama."
  }
];

const categories = [
  "Semua",
  "Pembayaran",
  "Pemasaran",
  "Operasional",
  "Penjualan Online",
  "Keamanan"
];

function GuideDetail({ guide, onBack, completed, onToggle }) {
  const Icon = guide.icon;
  const done = Boolean(completed[guide.id]);

  return (
    <div className="learning-detail">
      <button className="learning-back-button" onClick={onBack}>
        <ArrowLeft size={15} /> Kembali ke panduan
      </button>

      <div className={`learning-detail-hero ${guide.color}`}>
        <div className="learning-detail-icon"><Icon size={27} /></div>
        <span>{guide.category} · {guide.level} · {guide.duration}</span>
        <h2>{guide.title}</h2>
        <p>{guide.summary}</p>
      </div>

      <section className="learning-detail-section">
        <span className="section-kicker">APA YANG AKAN DIPELAJARI</span>
        <h3>Tujuan panduan</h3>
        <div className="learning-outcomes">
          {guide.outcomes.map((item) => (
            <div key={item}><CheckCircle2 size={16} />{item}</div>
          ))}
        </div>
      </section>

      <section className="learning-detail-section">
        <span className="section-kicker">LANGKAH PRAKTIS</span>
        <h3>Ikuti langkah berikut</h3>
        <div className="learning-steps">
          {guide.steps.map((step, index) => (
            <article className="learning-step" key={step.title}>
              <span className="learning-step-number">{String(index + 1).padStart(2, "0")}</span>
              <div>
                <h4>{step.title}</h4>
                <p>{step.detail}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <div className="learning-reminder">
        <Lightbulb size={18} />
        <p>{guide.reminder}</p>
      </div>

      <button
        className={`learning-mark-button ${done ? "done" : ""}`}
        onClick={() => onToggle(guide.id)}
      >
        {done ? <CheckCircle2 size={17} /> : <Circle size={17} />}
        {done ? "Panduan ditandai selesai" : "Tandai panduan selesai"}
      </button>
    </div>
  );
}

export default function DigitalLearning() {
  const [activeCategory, setActiveCategory] = useState("Semua");
  const [search, setSearch] = useState("");
  const [selectedGuide, setSelectedGuide] = useState(null);
  const [completed, setCompleted] = useState({});

  const filteredGuides = useMemo(() => {
    const query = search.trim().toLowerCase();

    return guides.filter((guide) => {
      const matchesCategory =
        activeCategory === "Semua" || guide.category === activeCategory;

      const matchesSearch =
        !query ||
        guide.title.toLowerCase().includes(query) ||
        guide.summary.toLowerCase().includes(query) ||
        guide.category.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, search]);

  const completedCount = Object.values(completed).filter(Boolean).length;

  function toggleCompleted(id) {
    setCompleted((previous) => ({
      ...previous,
      [id]: !previous[id]
    }));
  }

  if (selectedGuide) {
    return (
      <div className="digital-learning-page">
        <GuideDetail
          guide={selectedGuide}
          onBack={() => setSelectedGuide(null)}
          completed={completed}
          onToggle={toggleCompleted}
        />
      </div>
    );
  }

  return (
    <div className="digital-learning-page">
      <div className="learning-heading">
        <div>
          <span className="section-kicker">LARIS LEARNING CENTER</span>
          <h2>Learn, Improve, Grow.</h2>
          <p>
            Panduan praktis untuk membantu UMKM memahami dan mencoba teknologi
            digital sesuai kebutuhan usaha.
          </p>
        </div>
        <div className="learning-heading-icon"><GraduationCap size={29} /></div>
      </div>

      <section className="learning-progress-card">
        <div className="learning-progress-icon"><BookOpen size={21} /></div>
        <div className="learning-progress-copy">
          <strong>Learning progress</strong>
          <span>{completedCount} dari {guides.length} panduan ditandai selesai</span>
        </div>
        <div className="learning-progress-track">
          <div style={{ width: `${(completedCount / guides.length) * 100}%` }} />
        </div>
        <strong className="learning-progress-percent">
          {Math.round((completedCount / guides.length) * 100)}%
        </strong>
      </section>

      <div className="learning-toolbar">
        <div className="learning-search">
          <Search size={17} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari panduan..."
            aria-label="Cari panduan"
          />
        </div>
        <span className="learning-result-count">
          {filteredGuides.length} panduan tersedia
        </span>
      </div>

      <div className="learning-categories">
        {categories.map((category) => (
          <button
            key={category}
            className={activeCategory === category ? "selected" : ""}
            onClick={() => setActiveCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>

      {filteredGuides.length > 0 ? (
        <div className="learning-guide-grid">
          {filteredGuides.map((guide) => {
            const Icon = guide.icon;
            const done = Boolean(completed[guide.id]);

            return (
              <article className="learning-guide-card" key={guide.id}>
                <div className="learning-card-top">
                  <div className={`learning-guide-icon ${guide.color}`}>
                    <Icon size={22} />
                  </div>
                  {done && (
                    <span className="learning-done-pill">
                      <CheckCircle2 size={13} /> Selesai
                    </span>
                  )}
                </div>

                <span className="learning-guide-category">{guide.category}</span>
                <h3>{guide.title}</h3>
                <p>{guide.summary}</p>

                <div className="learning-card-meta">
                  <span><Clock3 size={14} /> {guide.duration}</span>
                  <span>{guide.level}</span>
                </div>

                <button
                  className="learning-open-button"
                  onClick={() => setSelectedGuide(guide)}
                >
                  Baca panduan <ArrowRight size={15} />
                </button>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="learning-no-results">
          <Search size={25} />
          <strong>Panduan tidak ditemukan</strong>
          <p>Coba kata kunci atau kategori yang berbeda.</p>
          <button onClick={() => { setSearch(""); setActiveCategory("Semua"); }}>
            Reset pencarian
          </button>
        </div>
      )}

      <div className="learning-disclaimer">
        <ShieldCheck size={17} />
        <p>
          Materi ini merupakan panduan pengantar yang disusun untuk edukasi.
          Periksa ketentuan, biaya, dan keamanan layanan langsung dari penyedia
          resmi sebelum menerapkannya pada usaha.
        </p>
      </div>
    </div>
  );
}
