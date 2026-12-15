import { useMemo, useState } from "react";
import {
  Search,
  MapPin,
  Store,
  ArrowRight,
  ArrowLeft,
  X,
  ShoppingBag,
  Utensils,
  Coffee,
  Shirt,
  Palette,
  Sprout,
  SlidersHorizontal,
  Image as ImageIcon
} from "lucide-react";
import "./ExploreUMKM.css";

const umkmListings = [
  {
    id: 1,
    name: "Dapur Rasa Nusantara",
    category: "Kuliner",
    location: "Jakarta Selatan",
    description: "Contoh usaha makanan rumahan dengan pilihan menu tradisional untuk kebutuhan harian.",
    detail: "Profil demonstrasi untuk memperlihatkan bagaimana usaha kuliner dapat menampilkan cerita produk, kategori, dan informasi usaha.",
    products: ["Nasi Nusantara", "Lauk rumahan", "Paket makan"],
    image: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=85",
    icon: Utensils,
    tone: "terracotta"
  },
  {
    id: 2,
    name: "Kopi Sudut Kota",
    category: "Minuman",
    location: "Bandung",
    description: "Contoh kedai minuman lokal dengan konsep sederhana dan suasana santai.",
    detail: "Profil demonstrasi untuk usaha minuman yang ingin memperkenalkan produk dan identitas mereknya secara digital.",
    products: ["Kopi susu", "Kopi hitam", "Minuman non-kopi"],
    image: "https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=900&q=85",
    icon: Coffee,
    tone: "sand"
  },
  {
    id: 3,
    name: "Kain Kita Studio",
    category: "Fashion",
    location: "Medan",
    description: "Contoh usaha fesyen yang menampilkan produk pakaian dan aksesori buatan lokal.",
    detail: "Profil demonstrasi untuk menunjukkan katalog produk, variasi, dan identitas usaha fesyen.",
    products: ["Tas kain", "Atasan kasual", "Aksesori"],
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=85",
    icon: Shirt,
    tone: "sage"
  },
  {
    id: 4,
    name: "Anyam Lestari",
    category: "Kerajinan",
    location: "Yogyakarta",
    description: "Contoh pengrajin produk anyaman dan dekorasi dengan inspirasi tradisi lokal.",
    detail: "Profil demonstrasi untuk usaha kerajinan yang ingin memperlihatkan proses, bahan, dan produk.",
    products: ["Keranjang anyaman", "Dekorasi rumah", "Souvenir"],
    image: "https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=900&q=85",
    icon: Palette,
    tone: "sand"
  },
  {
    id: 5,
    name: "Roti Pagi",
    category: "Kuliner",
    location: "Depok",
    description: "Contoh usaha roti rumahan dengan produk untuk sarapan dan camilan.",
    detail: "Profil demonstrasi untuk toko roti kecil yang ingin menampilkan pilihan produk dan informasi pemesanan.",
    products: ["Roti manis", "Roti isi", "Pastry"],
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=85",
    icon: Utensils,
    tone: "terracotta"
  },
  {
    id: 6,
    name: "Kebun Kota",
    category: "Pertanian",
    location: "Bogor",
    description: "Contoh usaha skala kecil yang menawarkan hasil kebun dan tanaman segar.",
    detail: "Profil demonstrasi untuk usaha pertanian atau kebun lokal yang ingin memperluas jangkauan informasi produk.",
    products: ["Sayuran segar", "Bibit tanaman", "Paket kebun rumah"],
    image: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=900&q=85",
    icon: Sprout,
    tone: "sage"
  }
];

const categories = [
  "Semua",
  "Kuliner",
  "Minuman",
  "Fashion",
  "Kerajinan",
  "Pertanian"
];

const locations = [
  "Semua lokasi",
  "Jakarta Selatan",
  "Bandung",
  "Medan",
  "Yogyakarta",
  "Depok",
  "Bogor"
];

function ListingDetail({ listing, onBack }) {
  const Icon = listing.icon;

  return (
    <div className="umkm-detail-page">
      <button className="umkm-back-button" onClick={onBack}>
        <ArrowLeft size={15} /> Kembali ke katalog
      </button>

      <article className="umkm-detail-card">
        <div className="umkm-detail-image-wrap">
          <img src={listing.image} alt={`Foto ilustrasi kategori ${listing.category}`} />
          <span className="umkm-demo-photo"><ImageIcon size={13} /> Foto ilustrasi</span>
        </div>

        <div className="umkm-detail-content">
          <span className="umkm-demo-label">CONTOH PROFIL DEMONSTRASI</span>
          <div className={`umkm-category-icon ${listing.tone}`}>
            <Icon size={23} />
          </div>
          <span className="umkm-category-name">{listing.category}</span>
          <h2>{listing.name}</h2>
          <div className="umkm-location-line">
            <MapPin size={15} /> {listing.location} <span>· lokasi contoh</span>
          </div>
          <p className="umkm-detail-description">{listing.description}</p>
          <p className="umkm-detail-description">{listing.detail}</p>

          <div className="umkm-product-section">
            <h3>Contoh produk atau layanan</h3>
            <div className="umkm-product-tags">
              {listing.products.map((product) => (
                <span key={product}>{product}</span>
              ))}
            </div>
          </div>

          <div className="umkm-demo-warning">
            <Store size={17} />
            <p>
              Ini adalah profil fiktif untuk demonstrasi tampilan LARIS.
              Nama usaha, lokasi, deskripsi, dan daftar produk bukan data
              bisnis terverifikasi.
            </p>
          </div>
        </div>
      </article>
    </div>
  );
}

export default function ExploreUMKM() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Semua");
  const [location, setLocation] = useState("Semua lokasi");
  const [selectedListing, setSelectedListing] = useState(null);

  const filteredListings = useMemo(() => {
    const query = search.trim().toLowerCase();

    return umkmListings.filter((listing) => {
      const matchesCategory =
        category === "Semua" || listing.category === category;

      const matchesLocation =
        location === "Semua lokasi" || listing.location === location;

      const matchesSearch =
        !query ||
        listing.name.toLowerCase().includes(query) ||
        listing.category.toLowerCase().includes(query) ||
        listing.location.toLowerCase().includes(query) ||
        listing.description.toLowerCase().includes(query);

      return matchesCategory && matchesLocation && matchesSearch;
    });
  }, [search, category, location]);

  function resetFilters() {
    setSearch("");
    setCategory("Semua");
    setLocation("Semua lokasi");
  }

  if (selectedListing) {
    return (
      <div className="explore-umkm-page">
        <ListingDetail
          listing={selectedListing}
          onBack={() => setSelectedListing(null)}
        />
      </div>
    );
  }

  return (
    <div className="explore-umkm-page">
      <section className="umkm-heading">
        <div>
          <span className="section-kicker">LOCAL BUSINESS DIRECTORY</span>
          <h2>Discover Local UMKM.</h2>
          <p>
            Kenali ragam contoh usaha lokal, jelajahi kategori, dan lihat
            bagaimana UMKM dapat memperkenalkan produknya secara digital.
          </p>
        </div>
        <div className="umkm-heading-icon"><Store size={28} /></div>
      </section>

      <section className="umkm-hero">
        <div className="umkm-hero-copy">
          <span>SUPPORT LOCAL BUSINESS</span>
          <h3>Setiap usaha punya cerita.</h3>
          <p>
            Temukan inspirasi dari beragam jenis usaha dan bayangkan bagaimana
            teknologi dapat membantu mereka berkembang.
          </p>
        </div>
        <div className="umkm-hero-image">
          <img
            src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1000&q=85"
            alt="Foto ilustrasi ruang usaha lokal"
          />
          <span>Foto ilustrasi suasana usaha</span>
        </div>
      </section>

      <section className="umkm-catalog-heading">
        <div>
          <span className="section-kicker">EXPLORE THE DIRECTORY</span>
          <h3>Jelajahi Katalog UMKM</h3>
          <p>Gunakan pencarian dan filter untuk menemukan contoh profil usaha.</p>
        </div>
        <span className="umkm-listing-count">{filteredListings.length} profil contoh</span>
      </section>

      <section className="umkm-filter-panel">
        <label className="umkm-search-box">
          <Search size={17} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari nama usaha, kategori, atau lokasi..."
            aria-label="Cari UMKM"
          />
        </label>

        <label className="umkm-location-filter">
          <MapPin size={16} />
          <select
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            aria-label="Filter lokasi"
          >
            {locations.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </label>
      </section>

      <div className="umkm-filter-label">
        <SlidersHorizontal size={15} />
        <span>Filter kategori</span>
      </div>

      <div className="umkm-category-filters">
        {categories.map((item) => (
          <button
            key={item}
            className={category === item ? "selected" : ""}
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {filteredListings.length > 0 ? (
        <section className="umkm-listing-grid">
          {filteredListings.map((listing) => {
            const Icon = listing.icon;

            return (
              <article className="umkm-listing-card" key={listing.id}>
                <div className="umkm-listing-image">
                  <img
                    src={listing.image}
                    alt={`Foto ilustrasi kategori ${listing.category}`}
                    loading="lazy"
                  />
                  <span className="umkm-photo-label">Foto ilustrasi</span>
                  <span className="umkm-category-badge">{listing.category}</span>
                </div>

                <div className="umkm-listing-body">
                  <div className={`umkm-category-icon ${listing.tone}`}>
                    <Icon size={19} />
                  </div>
                  <span className="umkm-demo-label">CONTOH PROFIL</span>
                  <h3>{listing.name}</h3>
                  <div className="umkm-location-line">
                    <MapPin size={14} />
                    {listing.location}
                  </div>
                  <p>{listing.description}</p>
                  <button
                    className="umkm-view-button"
                    onClick={() => setSelectedListing(listing)}
                  >
                    Lihat profil <ArrowRight size={15} />
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      ) : (
        <div className="umkm-empty-state">
          <Search size={26} />
          <strong>Profil tidak ditemukan</strong>
          <p>Coba kata kunci, kategori, atau lokasi yang berbeda.</p>
          <button onClick={resetFilters}>Reset filter</button>
        </div>
      )}

      <section className="umkm-data-note">
        <ShoppingBag size={18} />
        <p>
          <strong>Catatan data:</strong> seluruh nama, lokasi, dan deskripsi
          pada katalog ini adalah data fiktif untuk demonstrasi antarmuka.
          Foto merupakan ilustrasi kategori, bukan dokumentasi usaha yang
          disebutkan. Untuk versi publik, gunakan data UMKM nyata yang
          memiliki izin publikasi dan telah diverifikasi.
        </p>
      </section>
    </div>
  );
}
