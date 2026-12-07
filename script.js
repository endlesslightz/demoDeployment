/* ==========================================================================
   PTIK FKIP UNS — Interactive Behavior (Sticky Header, Carousel, Video, Modal)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const header = document.getElementById("siteHeader");
  const menuToggle = document.getElementById("menuToggle");
  const primaryNav = document.getElementById("primaryNav");
  const navLinks = document.querySelectorAll(".nav-link");
  const toTopBtn = document.getElementById("toTopBtn");

  // 1. Sticky Navbar + Scroll-to-Top Visibility + Active Section Highlight
  const sections = Array.from(document.querySelectorAll("main section[id], footer[id]"));

  const handleScroll = () => {
    const scrollY = window.scrollY;
    header.classList.toggle("scrolled", scrollY > 40);
    toTopBtn.classList.toggle("visible", scrollY > 360);

    let currentId = "beranda";
    for (const section of sections) {
      const top = section.offsetTop - 130;
      if (scrollY >= top) {
        currentId = section.id;
      }
    }

    navLinks.forEach((link) => {
      const targetId = link.getAttribute("href").replace("#", "");
      link.classList.toggle("active", targetId === currentId);
    });
  };

  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  toTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // 2. Mobile Navigation Toggle
  menuToggle.addEventListener("click", () => {
    const isOpen = primaryNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  primaryNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      primaryNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });

  // 3. Click-to-Play YouTube Video Facades
  document.querySelectorAll(".video-card").forEach((card) => {
    const playBtn = card.querySelector(".play-btn");
    const videoId = card.dataset.youtubeId;
    const title = card.dataset.videoTitle || "Video PTIK UNS";

    if (!playBtn || !videoId) return;

    playBtn.addEventListener("click", () => {
      const iframe = document.createElement("iframe");
      iframe.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
      iframe.title = title;
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      iframe.allowFullscreen = true;
      card.innerHTML = "";
      card.appendChild(iframe);
    });
  });

  // 4. News Carousel (4-col desktop, 2-col tablet, 1-col mobile + autoplay)
  const newsTrack = document.getElementById("newsTrack");
  const newsCards = Array.from(newsTrack.querySelectorAll(".news-card"));
  const newsPrev = document.getElementById("newsPrev");
  const newsNext = document.getElementById("newsNext");
  const newsDotsContainer = document.getElementById("newsDots");
  const toggleAllNewsBtn = document.getElementById("toggleAllNews");

  let currentIndex = 0;
  let isExpanded = false;
  let autoplayTimer = null;

  const getVisibleCount = () => {
    if (window.innerWidth <= 600) return 1;
    if (window.innerWidth <= 1024) return 2;
    return 4;
  };

  const getMaxIndex = () => Math.max(0, newsCards.length - getVisibleCount());

  const renderDots = () => {
    newsDotsContainer.innerHTML = "";
    if (isExpanded) return;

    const totalPages = getMaxIndex() + 1;
    for (let i = 0; i < totalPages; i++) {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = `carousel-dot${i === currentIndex ? " active" : ""}`;
      dot.setAttribute("aria-label", `Tampilkan slide berita ${i + 1}`);
      dot.addEventListener("click", () => {
        currentIndex = i;
        updateCarousel();
        resetAutoplay();
      });
      newsDotsContainer.appendChild(dot);
    }
  };

  const updateCarousel = (instant = false) => {
    if (isExpanded) {
      newsTrack.style.transform = "none";
      return;
    }

    const maxIndex = getMaxIndex();
    if (currentIndex > maxIndex) currentIndex = 0;
    if (currentIndex < 0) currentIndex = maxIndex;

    if (instant) {
      newsTrack.style.transition = "none";
    }

    const cardWidth = newsCards[0].getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(newsTrack).gap) || 20;
    const offset = Math.round(currentIndex * (cardWidth + gap));
    newsTrack.style.transform = `translateX(-${offset}px)`;

    if (instant) {
      void newsTrack.offsetWidth;
      newsTrack.style.transition = "";
    }

    renderDots();
  };

  const startAutoplay = () => {
    stopAutoplay();
    if (isExpanded) return;
    autoplayTimer = setInterval(() => {
      const maxIndex = getMaxIndex();
      currentIndex = currentIndex >= maxIndex ? 0 : currentIndex + 1;
      updateCarousel();
    }, 5000);
  };

  const stopAutoplay = () => {
    if (autoplayTimer) {
      clearInterval(autoplayTimer);
      autoplayTimer = null;
    }
  };

  const resetAutoplay = () => {
    stopAutoplay();
    startAutoplay();
  };

  newsPrev.addEventListener("click", () => {
    if (isExpanded) return;
    currentIndex -= 1;
    updateCarousel();
    resetAutoplay();
  });

  newsNext.addEventListener("click", () => {
    if (isExpanded) return;
    currentIndex += 1;
    updateCarousel();
    resetAutoplay();
  });

  toggleAllNewsBtn.addEventListener("click", () => {
    isExpanded = !isExpanded;
    newsTrack.classList.toggle("expanded", isExpanded);
    toggleAllNewsBtn.textContent = isExpanded ? "Mode Carousel" : "Lihat Semua";
    newsPrev.disabled = isExpanded;
    newsNext.disabled = isExpanded;
    if (isExpanded) {
      stopAutoplay();
      newsDotsContainer.innerHTML = "";
    } else {
      updateCarousel();
      startAutoplay();
    }
  });

  newsTrack.addEventListener("mouseenter", stopAutoplay);
  newsTrack.addEventListener("mouseleave", startAutoplay);

  let resizeRaf = null;
  window.addEventListener("resize", () => {
    if (resizeRaf) cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(() => {
      const maxIndex = getMaxIndex();
      if (currentIndex > maxIndex) currentIndex = maxIndex;
      updateCarousel(true);
    });
  });

  updateCarousel();
  startAutoplay();

  // 5. Detail Modal for Highlight Cards & News Articles
  const modal = document.getElementById("infoModal");
  const modalClose = document.getElementById("modalClose");
  const modalEyebrow = document.getElementById("modalEyebrow");
  const modalTitle = document.getElementById("modalTitle");
  const modalContent = document.getElementById("modalContent");

  const modalData = {
    akreditasi: {
      eyebrow: "PENJAMINAN MUTU",
      title: "Akreditasi Program Studi PTIK FKIP UNS",
      html: `
        <p>Program Studi Pendidikan Teknik Informatika dan Komputer (PTIK) FKIP UNS menjaga standar mutu pendidikan melalui evaluasi berkelanjutan oleh lembaga akreditasi nasional dan internasional.</p>
        <ul>
          <li><strong>Akreditasi Nasional (BAN-PT / LAMDIK):</strong> Menjamin kesesuaian kurikulum, kualitas dosen, fasilitas pembelajaran, dan daya serap lulusan.</li>
          <li><strong>Standar Penjaminan Mutu Internal (SPMI):</strong> Audit mutu rutin di lingkungan Fakultas Keguruan dan Ilmu Pendidikan UNS.</li>
          <li><strong>Profil Lulusan:</strong> Pendidik kejuruan bidang TIK, pengembang perangkat lunak, administrator jaringan, dan peneliti pendidikan informatika.</li>
        </ul>
      `,
    },
    fasilitas: {
      eyebrow: "KAMPUS V JPTK FKIP UNS",
      title: "Fasilitas Pembelajaran & Laboratorium",
      html: `
        <p>Berlokasi strategis di Kampus V JPTK FKIP UNS Pabelan, Kartasura, Sukoharjo, fasilitas PTIK dirancang untuk mendukung praktik rekayasa informatika dan pembelajaran mikro.</p>
        <ul>
          <li><strong>Laboratorium Komputer &amp; Rekayasa Perangkat Lunak:</strong> Perangkat kerja modern untuk pemrograman, basis data, dan pengembangan web/mobile.</li>
          <li><strong>Laboratorium Jaringan &amp; Sistem Cerdas:</strong> Peralatan jaringan komputer, mikrokontroler IoT, dan komputasi kecerdasan buatan.</li>
          <li><strong>Studio Multimedia &amp; Perpustakaan:</strong> Fasilitas produksi media pembelajaran interaktif serta koleksi referensi akademik digital.</li>
        </ul>
      `,
    },
    jalur: {
      eyebrow: "PENERIMAAN MAHASISWA BARU",
      title: "Jalur Penerimaan PTIK FKIP UNS",
      html: `
        <p>Calon mahasiswa lulusan SMA/SMK/MA dapat mendaftar ke Program Studi PTIK FKIP UNS melalui beberapa jalur seleksi resmi Universitas Sebelas Maret:</p>
        <ul>
          <li><strong>SNBP (Seleksi Nasional Berdasarkan Prestasi):</strong> Seleksi berbasis nilai rapor dan prestasi akademik/non-akademik.</li>
          <li><strong>SNBT (Seleksi Nasional Berdasarkan Tes):</strong> Seleksi nasional melalui Ujian Tulis Berbasis Komputer (UTBK).</li>
          <li><strong>Seleksi Mandiri UNS (SM UNS):</strong> Jalur mandiri Universitas Sebelas Maret melalui skema ujian tulis, nilai UTBK, maupun prestasi.</li>
        </ul>
      `,
    },
  };

  const openModal = ({ eyebrow, title, html }) => {
    modalEyebrow.textContent = eyebrow;
    modalTitle.textContent = title;
    modalContent.innerHTML = html;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    modalClose.focus();
  };

  const closeModal = () => {
    modal.hidden = true;
    document.body.style.overflow = "";
  };

  document.querySelectorAll("[data-modal-trigger]").forEach((trigger) => {
    trigger.addEventListener("click", (e) => {
      const key = trigger.dataset.modalTrigger;
      if (modalData[key]) {
        e.preventDefault();
        openModal(modalData[key]);
      }
    });
  });

  newsCards.forEach((card) => {
    const readBtn = card.querySelector(".news-read-link");
    const openArticle = () => {
      const date = card.querySelector(".news-date")?.textContent || "Berita PTIK";
      const title = card.querySelector("h3")?.textContent || "";
      const summary = card.querySelector("p")?.textContent || "";
      openModal({
        eyebrow: `BERITA PTIK • ${date}`,
        title,
        html: `
          <p>${summary}</p>
          <p>Kegiatan ini merupakan bagian dari rangkaian program kerja Program Studi Pendidikan Teknik Informatika dan Komputer (PTIK) FKIP UNS dalam mendorong kolaborasi pendidikan, penelitian, dan pengabdian kepada masyarakat.</p>
        `,
      });
    };

    if (readBtn) {
      readBtn.addEventListener("click", openArticle);
    }
  });

  modalClose.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });
});
