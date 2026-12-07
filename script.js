/* ==========================================================================
   Razer Street — Declare Your Style
   Interactive Animations, Live IST Schedule, Style Finder & Booking Pass
   ========================================================================== */

(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Real opening hours in minutes from midnight (IST)
  // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  const SALON_HOURS = {
    0: { name: "Sunday", open: 8 * 60 + 30, close: 21 * 60, label: "8:30 AM – 9:00 PM" },
    1: { name: "Monday", open: 8 * 60 + 30, close: 21 * 60, label: "8:30 AM – 9:00 PM" },
    2: { name: "Tuesday", open: 10 * 60, close: 19 * 60, label: "10:00 AM – 7:00 PM" },
    3: { name: "Wednesday", open: 8 * 60 + 30, close: 21 * 60, label: "8:30 AM – 9:00 PM" },
    4: { name: "Thursday", open: 8 * 60 + 30, close: 21 * 60, label: "8:30 AM – 9:00 PM" },
    5: { name: "Friday", open: 8 * 60 + 30, close: 21 * 60, label: "8:30 AM – 9:00 PM" },
    6: { name: "Saturday", open: 8 * 60 + 30, close: 21 * 60, label: "8:30 AM – 9:00 PM" },
  };

  /* ------------------------------------------------------------------------
     1. Preloader Curtain
  ------------------------------------------------------------------------ */
  const preloader = document.getElementById("preloader");
  window.addEventListener("load", () => {
    const delay = prefersReducedMotion ? 50 : 950;
    setTimeout(() => {
      preloader?.classList.add("is-done");
    }, delay);
  });

  /* ------------------------------------------------------------------------
     2. Footer Year & Toast Helper
  ------------------------------------------------------------------------ */
  const yearEl = document.getElementById("currentYear");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2600);
  }

  /* ------------------------------------------------------------------------
     3. Scroll Progress, Sticky Header & Active Section Nav
  ------------------------------------------------------------------------ */
  const progressBar = document.getElementById("scrollProgressBar");
  const siteHeader = document.getElementById("siteHeader");
  const navLinks = Array.from(document.querySelectorAll(".nav__link"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  function onScroll() {
    const scrollTop = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const pct = maxScroll > 0 ? Math.min(100, (scrollTop / maxScroll) * 100) : 0;

    if (progressBar) progressBar.style.width = `${pct}%`;
    if (siteHeader) siteHeader.classList.toggle("is-scrolled", scrollTop > 36);

    const marker = scrollTop + 160;
    let activeId = "";
    for (const sec of sections) {
      if (sec.offsetTop <= marker) activeId = sec.id;
    }
    navLinks.forEach((link) => {
      link.classList.toggle("is-active", link.getAttribute("href") === `#${activeId}`);
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------------------------------
     4. Mobile Navigation Drawer
  ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById("menuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");

  function setDrawerOpen(open) {
    if (!mobileDrawer || !menuToggle) return;
    mobileDrawer.classList.toggle("is-open", open);
    mobileDrawer.setAttribute("aria-hidden", String(!open));
    menuToggle.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  }

  menuToggle?.addEventListener("click", () => {
    const isOpen = mobileDrawer?.classList.contains("is-open");
    setDrawerOpen(!isOpen);
  });

  document.querySelectorAll("[data-close-drawer]").forEach((el) => {
    el.addEventListener("click", () => setDrawerOpen(false));
  });

  /* ------------------------------------------------------------------------
     5. Cursor Glow, Magnetic Buttons & 3D Tilt Card
  ------------------------------------------------------------------------ */
  if (!prefersReducedMotion && window.matchMedia("(pointer: fine)").matches) {
    const cursorGlow = document.getElementById("cursorGlow");
    if (cursorGlow) {
      window.addEventListener(
        "pointermove",
        (e) => {
          cursorGlow.classList.add("is-active");
          cursorGlow.style.transform = `translate3d(${e.clientX - 170}px, ${e.clientY - 170}px, 0)`;
        },
        { passive: true }
      );
    }

    document.querySelectorAll(".magnetic").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.18;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.18;
        btn.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });

    const tiltStage = document.getElementById("heroTiltCard");
    if (tiltStage) {
      tiltStage.addEventListener("pointermove", (e) => {
        const rect = tiltStage.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        tiltStage.style.transform = `rotateY(${px * 12}deg) rotateX(${-py * 10}deg)`;
      });
      tiltStage.addEventListener("pointerleave", () => {
        tiltStage.style.transform = "rotateY(0deg) rotateX(0deg)";
      });
    }
  }

  /* ------------------------------------------------------------------------
     6. Ambient Gold Particle Canvas in Hero
  ------------------------------------------------------------------------ */
  const canvas = document.getElementById("heroParticles");
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let particles = [];

    function resizeCanvas() {
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
      const count = Math.min(44, Math.max(18, Math.floor(width / 32)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.8 + 0.6,
        vx: (Math.random() - 0.5) * 0.22,
        vy: -Math.random() * 0.35 - 0.08,
        alpha: Math.random() * 0.5 + 0.2,
      }));
    }

    function tickParticles() {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(229, 193, 88, ${p.alpha})`;
        ctx.fill();
      }
      requestAnimationFrame(tickParticles);
    }

    resizeCanvas();
    tickParticles();
    window.addEventListener("resize", resizeCanvas);
  }

  /* ------------------------------------------------------------------------
     7. Live IST Opening Status & Today's Hours Highlight
  ------------------------------------------------------------------------ */
  function getShivpuriTimeParts() {
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Kolkata",
      weekday: "short",
      hour: "numeric",
      minute: "numeric",
      hour12: false,
    });
    const parts = formatter.formatToParts(new Date());
    const map = {};
    for (const part of parts) map[part.type] = part.value;

    const weekdayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    const day = weekdayMap[map.weekday] ?? new Date().getDay();
    const hour = Number(map.hour) % 24;
    const minute = Number(map.minute);
    return { day, mins: hour * 60 + minute };
  }

  function formatMinutes(totalMins) {
    const h24 = Math.floor(totalMins / 60);
    const m = totalMins % 60;
    const suffix = h24 >= 12 ? "PM" : "AM";
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
  }

  function updateLiveStatus() {
    const { day, mins } = getShivpuriTimeParts();
    const today = SALON_HOURS[day];
    const pill = document.getElementById("liveStatusPill");
    const statusText = document.getElementById("liveStatusText");

    document.querySelectorAll("#hoursList li").forEach((li) => {
      li.classList.toggle("is-today", Number(li.dataset.day) === day);
    });

    if (!pill || !statusText || !today) return;

    if (mins >= today.open && mins < today.close) {
      pill.classList.add("is-open");
      statusText.textContent = `Open Now · Closes ${formatMinutes(today.close)} IST`;
    } else if (mins < today.open) {
      pill.classList.remove("is-open");
      statusText.textContent = `Closed · Opens ${formatMinutes(today.open)} Today`;
    } else {
      const nextDay = SALON_HOURS[(day + 1) % 7];
      pill.classList.remove("is-open");
      statusText.textContent = `Closed · Opens ${formatMinutes(nextDay.open)} ${nextDay.name.slice(0, 3)}`;
    }
  }

  updateLiveStatus();
  setInterval(updateLiveStatus, 60000);

  /* ------------------------------------------------------------------------
     8. Scroll Reveal, Animated Counters & Score Bars
  ------------------------------------------------------------------------ */
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const delay = Number(entry.target.dataset.delay || 0);
        setTimeout(() => {
          entry.target.classList.add("is-revealed");
        }, delay);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.14 }
  );

  document.querySelectorAll("[data-reveal]").forEach((el) => revealObserver.observe(el));

  function animateCounter(el) {
    const target = Number(el.dataset.target || 0);
    const decimals = Number(el.dataset.decimals || 0);
    if (prefersReducedMotion) {
      el.textContent = target.toFixed(decimals);
      return;
    }
    const duration = 1200;
    const start = performance.now();
    function frame(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = (target * eased).toFixed(decimals);
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  const scoreSection = document.querySelector(".score-card");
  if (scoreSection) {
    const scoreObserver = new IntersectionObserver(
      (entries, observer) => {
        if (!entries[0].isIntersecting) return;
        scoreSection.querySelectorAll(".counter").forEach(animateCounter);
        scoreSection.querySelectorAll(".score-bar").forEach((bar) => {
          const fill = bar.querySelector(".score-bar__fill");
          if (fill) fill.style.width = `${bar.dataset.pct || 0}%`;
        });
        observer.unobserve(scoreSection);
      },
      { threshold: 0.25 }
    );
    scoreObserver.observe(scoreSection);
  }

  /* ------------------------------------------------------------------------
     9. Interactive Studio Spaces Showcase
  ------------------------------------------------------------------------ */
  const STUDIO_ZONES = {
    floor: {
      tag: "Main Styling Floor",
      title: "Backlit Mirrors & Signature Leather Chairs",
      desc: "A full row of plush brown leather styling chairs facing tall, rounded backlit mirrors, vintage wall sconces, chandelier lighting, and curated grooming displays.",
      svg: `
        <svg viewBox="0 0 420 190" fill="none" xmlns="http://www.w3.org/2000/svg">
          <line x1="24" y1="164" x2="396" y2="164" stroke="rgba(212,175,55,0.28)" stroke-width="1"/>
          ${[70, 175, 280].map(
            (x) => `
            <rect x="${x}" y="22" width="66" height="106" rx="33" fill="rgba(212,175,55,0.06)" stroke="#d4af37" stroke-width="1.6"/>
            <rect x="${x + 6}" y="28" width="54" height="94" rx="27" stroke="rgba(246,225,156,0.28)" stroke-width="0.8"/>
            <rect x="${x + 15}" y="136" width="36" height="22" rx="6" fill="#5e3b24" stroke="#d4af37" stroke-width="1"/>
            <rect x="${x + 29}" y="158" width="8" height="6" fill="#82796e"/>
          `
          ).join("")}
          <circle cx="52" cy="54" r="5" fill="#f6e19c" opacity="0.75"/>
          <circle cx="155" cy="54" r="5" fill="#f6e19c" opacity="0.75"/>
          <circle cx="260" cy="54" r="5" fill="#f6e19c" opacity="0.75"/>
          <circle cx="365" cy="54" r="5" fill="#f6e19c" opacity="0.75"/>
        </svg>
      `,
    },
    wash: {
      tag: "Wash & Pedicure Sanctuary",
      title: "Dedicated Shampoo Basins & Elevated Pedicure Chair",
      desc: "Reclining brown-and-cream leather shampoo chairs with ceramic basins flanking a central pedicure throne—set against backlit shelving for true relaxation.",
      svg: `
        <svg viewBox="0 0 420 190" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="46" y="20" width="328" height="32" rx="6" fill="rgba(212,175,55,0.05)" stroke="rgba(212,175,55,0.25)"/>
          <path d="M68 122 C68 92, 128 92, 128 122 L128 156 L68 156 Z" fill="#5e3b24" stroke="#d4af37" stroke-width="1.4"/>
          <ellipse cx="98" cy="96" rx="22" ry="10" fill="#1b1713" stroke="#f6e19c" stroke-width="1.2"/>
          <rect x="172" y="72" width="76" height="86" rx="14" fill="#6f462b" stroke="#d4af37" stroke-width="1.6"/>
          <rect x="184" y="138" width="52" height="22" rx="8" fill="#f4efe6" opacity="0.9"/>
          <path d="M292 122 C292 92, 352 92, 352 122 L352 156 L292 156 Z" fill="#5e3b24" stroke="#d4af37" stroke-width="1.4"/>
          <ellipse cx="322" cy="96" rx="22" ry="10" fill="#1b1713" stroke="#f6e19c" stroke-width="1.2"/>
        </svg>
      `,
    },
    lounge: {
      tag: "Reception & Waiting Lounge",
      title: "Warm Welcome & Framed Style Gallery",
      desc: "Step through the glass entrance into a warm hallway with plush leather seating, framed art, display trophies, and courteous staff ready to welcome you.",
      svg: `
        <svg viewBox="0 0 420 190" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="50" y="34" width="58" height="44" rx="4" stroke="#d4af37" stroke-width="1.3" fill="rgba(212,175,55,0.06)"/>
          <rect x="122" y="34" width="58" height="44" rx="4" stroke="#d4af37" stroke-width="1.3" fill="rgba(212,175,55,0.06)"/>
          <rect x="52" y="108" width="136" height="48" rx="12" fill="#5e3b24" stroke="#d4af37" stroke-width="1.4"/>
          <rect x="242" y="28" width="122" height="128" rx="8" stroke="rgba(246,225,156,0.45)" stroke-width="1.5" fill="rgba(255,255,255,0.03)"/>
          <line x1="303" y1="28" x2="303" y2="156" stroke="rgba(246,225,156,0.28)" stroke-width="1"/>
          <circle cx="294" cy="94" r="3" fill="#d4af37"/>
          <circle cx="312" cy="94" r="3" fill="#d4af37"/>
        </svg>
      `,
    },
  };

  const studioVisual = document.getElementById("studioVisual");
  const studioZoneTag = document.getElementById("studioZoneTag");
  const studioZoneTitle = document.getElementById("studioZoneTitle");
  const studioZoneDesc = document.getElementById("studioZoneDesc");
  const studioTabs = document.querySelectorAll(".studio-tab");

  function renderStudioZone(key) {
    const zone = STUDIO_ZONES[key];
    if (!zone || !studioVisual) return;
    studioVisual.style.opacity = "0";
    setTimeout(() => {
      studioVisual.innerHTML = zone.svg;
      if (studioZoneTag) studioZoneTag.textContent = zone.tag;
      if (studioZoneTitle) studioZoneTitle.textContent = zone.title;
      if (studioZoneDesc) studioZoneDesc.textContent = zone.desc;
      studioVisual.style.opacity = "1";
    }, 140);
  }

  studioTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      studioTabs.forEach((t) => {
        t.classList.remove("is-active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("is-active");
      tab.setAttribute("aria-selected", "true");
      renderStudioZone(tab.dataset.zone);
    });
  });

  renderStudioZone("floor");

  /* ------------------------------------------------------------------------
     10. Services Category Filtering
  ------------------------------------------------------------------------ */
  const filterPills = document.querySelectorAll(".filter-pill");
  const serviceCards = document.querySelectorAll(".service-card");

  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const filter = pill.dataset.filter;
      filterPills.forEach((p) => {
        p.classList.remove("is-active");
        p.setAttribute("aria-selected", "false");
      });
      pill.classList.add("is-active");
      pill.setAttribute("aria-selected", "true");

      let visibleIdx = 0;
      serviceCards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !match);
        card.classList.remove("is-pop");
        if (match) {
          void card.offsetWidth;
          card.style.animationDelay = `${visibleIdx * 45}ms`;
          card.classList.add("is-pop");
          visibleIdx += 1;
        }
      });
    });
  });

  /* ------------------------------------------------------------------------
     11. Interactive Style Finder Configurator
  ------------------------------------------------------------------------ */
  const finderState = { texture: "straight", vibe: "sharp", addon: "beard" };

  const VIBE_RECOMMENDATIONS = {
    sharp: {
      base: "Precision Low Fade",
      service: "Precision Low Fade & Taper",
      prompt: "Low fade, crisp razor edges",
      summary: "Clean tapered sides that highlight sharp contours on top for an unmistakable, camera-ready finish.",
      mins: 35,
    },
    classic: {
      base: "Executive Scissor Taper",
      service: "Signature Haircut & Styling",
      prompt: "Classic taper, natural side part",
      summary: "Balanced scissor-over-comb shaping that grows out gracefully and stays boardroom-ready all week.",
      mins: 35,
    },
    easy: {
      base: "Textured Crop Cut",
      service: "Signature Haircut & Styling",
      prompt: "Easy textured crop, soft taper",
      summary: "Effortless morning styling tailored to your natural hair fall—minimal product needed.",
      mins: 30,
    },
    refresh: {
      base: "Complete Style Transformation",
      service: "Complete Style Transformation",
      prompt: "Fresh cut + tone & full groom",
      summary: "A full head-turning reset combining fresh shaping, tone refresh, and polished finishing.",
      mins: 65,
    },
  };

  const TEXTURE_NOTES = {
    straight: "Lightweight layering for clean movement.",
    wavy: "Controlled flow that keeps natural wave definition.",
    coarse: "Precision debulking & softening so sides stay neat.",
    curly: "Defined curl silhouette with clean temple & neck lines.",
  };

  const ADDON_NOTES = {
    beard: { label: "Crisp Beard Line-Up", mins: 20 },
    wash: { label: "Shampoo & Deep Conditioning", mins: 20 },
    pedicure: { label: "Pedicure & Foot Relaxation", mins: 40 },
  };

  const recCard = document.getElementById("recommendationCard");
  const recTitle = document.getElementById("recTitle");
  const recSummary = document.getElementById("recSummary");
  const recTime = document.getElementById("recTime");
  const recPrompt = document.getElementById("recPrompt");
  const recBookBtn = document.getElementById("recBookBtn");
  let currentRecommendedService = "Precision Low Fade & Taper";

  function updateRecommendation() {
    const v = VIBE_RECOMMENDATIONS[finderState.vibe];
    const tNote = TEXTURE_NOTES[finderState.texture];
    const a = ADDON_NOTES[finderState.addon];
    if (!v || !a) return;

    currentRecommendedService = v.service;
    if (recTitle) recTitle.textContent = `${v.base} + ${a.label}`;
    if (recSummary) recSummary.textContent = `${v.summary} ${tNote}`;
    if (recTime) recTime.textContent = `~${v.mins + a.mins} mins`;
    if (recPrompt) recPrompt.textContent = `"${v.prompt}"`;

    if (recCard) {
      recCard.classList.remove("is-updating");
      void recCard.offsetWidth;
      recCard.classList.add("is-updating");
    }
  }

  document.querySelectorAll("[data-finder-group]").forEach((group) => {
    const key = group.dataset.finderGroup;
    group.querySelectorAll(".choice-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        group.querySelectorAll(".choice-btn").forEach((b) => b.classList.remove("is-selected"));
        btn.classList.add("is-selected");
        finderState[key] = btn.dataset.value;
        updateRecommendation();
      });
    });
  });

  updateRecommendation();

  /* ------------------------------------------------------------------------
     12. Review Topic Filter Pills
  ------------------------------------------------------------------------ */
  const topicPills = document.querySelectorAll(".topic-pill");
  const reviewCards = document.querySelectorAll(".review-card");

  topicPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const topic = pill.dataset.topic;
      topicPills.forEach((p) => p.classList.remove("is-active"));
      pill.classList.add("is-active");

      reviewCards.forEach((card) => {
        const topics = (card.dataset.topics || "").split(" ");
        const matches = topic === "all" || topics.includes(topic);
        card.classList.toggle("is-dimmed", !matches);
      });
    });
  });

  /* ------------------------------------------------------------------------
     13. Copy Address & Plus Code Actions
  ------------------------------------------------------------------------ */
  async function copyText(text, label) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`${label} copied to clipboard`);
    } catch {
      showToast(text);
    }
  }

  document.getElementById("copyAddressBtn")?.addEventListener("click", () => {
    copyText("Razer Street, Theme Road, Kamla Ganj, Shivpuri, Madhya Pradesh 473638", "Address");
  });

  document.getElementById("copyPlusCodeBtn")?.addEventListener("click", () => {
    copyText("CMJ5+9R Shivpuri, Madhya Pradesh", "Plus Code");
  });

  /* ------------------------------------------------------------------------
     14. Interactive Booking Modal & Digital Appointment Pass
  ------------------------------------------------------------------------ */
  const bookingDialog = document.getElementById("bookingDialog");
  const bookingForm = document.getElementById("bookingForm");
  const bookingPass = document.getElementById("bookingPass");
  const bookingPassDetails = document.getElementById("bookingPassDetails");
  const bookServiceSelect = document.getElementById("bookService");
  const bookDateInput = document.getElementById("bookDate");
  const bookTimeSelect = document.getElementById("bookTime");
  const slotHoursHint = document.getElementById("slotHoursHint");
  const whatsappPassLink = document.getElementById("whatsappPassLink");

  function populateTimeSlots(dateStr) {
    if (!bookTimeSelect) return;
    const selectedDate = dateStr ? new Date(`${dateStr}T12:00:00`) : new Date();
    const dayIdx = selectedDate.getDay();
    const hours = SALON_HOURS[dayIdx] || SALON_HOURS[1];

    if (slotHoursHint) slotHoursHint.textContent = `(${hours.label})`;

    bookTimeSelect.innerHTML = "";
    for (let m = hours.open; m <= hours.close - 30; m += 30) {
      const opt = document.createElement("option");
      const label = formatMinutes(m);
      opt.value = label;
      opt.textContent = label;
      bookTimeSelect.appendChild(opt);
    }
  }

  function openBookingModal(preselectedService, prefilledNotes) {
    if (!bookingDialog) return;
    if (bookDateInput && !bookDateInput.value) {
      const todayIso = new Date().toISOString().split("T")[0];
      bookDateInput.min = todayIso;
      bookDateInput.value = todayIso;
    }
    populateTimeSlots(bookDateInput?.value);

    if (preselectedService && bookServiceSelect) {
      bookServiceSelect.value = preselectedService;
    }
    const notesInput = document.getElementById("bookNotes");
    if (prefilledNotes && notesInput) {
      notesInput.value = prefilledNotes;
    }

    if (bookingForm) bookingForm.hidden = false;
    if (bookingPass) bookingPass.hidden = true;
    bookingDialog.showModal();
  }

  bookDateInput?.addEventListener("change", (e) => {
    populateTimeSlots(e.target.value);
  });

  document.querySelectorAll("[data-open-booking]").forEach((btn) => {
    btn.addEventListener("click", () => openBookingModal());
  });

  document.querySelectorAll("[data-book-service]").forEach((btn) => {
    btn.addEventListener("click", () => openBookingModal(btn.dataset.bookService));
  });

  recBookBtn?.addEventListener("click", () => {
    const promptNote = recPrompt ? `Style Finder: ${recPrompt.textContent}` : "";
    openBookingModal(currentRecommendedService, promptNote);
  });

  document.getElementById("closeBookingBtn")?.addEventListener("click", () => {
    bookingDialog?.close();
  });

  bookingDialog?.addEventListener("click", (e) => {
    if (e.target === bookingDialog) bookingDialog.close();
  });

  document.getElementById("resetBookingBtn")?.addEventListener("click", () => {
    if (bookingForm) bookingForm.hidden = false;
    if (bookingPass) bookingPass.hidden = true;
  });

  bookingForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("bookName")?.value.trim() || "Guest";
    const phone = document.getElementById("bookPhone")?.value.trim() || "";
    const service = bookServiceSelect?.value || "Haircut";
    const date = bookDateInput?.value || "";
    const time = bookTimeSelect?.value || "";
    const notes = document.getElementById("bookNotes")?.value.trim() || "None";

    if (bookingPassDetails) {
      bookingPassDetails.innerHTML = `
        <div><strong>Guest:</strong> ${escapeHtml(name)} (${escapeHtml(phone)})</div>
        <div><strong>Service:</strong> ${escapeHtml(service)}</div>
        <div><strong>Date &amp; Time:</strong> ${escapeHtml(date)} at ${escapeHtml(time)}</div>
        <div><strong>Notes:</strong> ${escapeHtml(notes)}</div>
        <div><strong>Location:</strong> Theme Road, Kamla Ganj, Shivpuri</div>
      `;
    }

    if (whatsappPassLink) {
      const waText = encodeURIComponent(
        `Hi Razer Street! I'd like to book a chair:\nName: ${name}\nPhone: ${phone}\nService: ${service}\nDate: ${date} at ${time}\nNotes: ${notes}`
      );
      whatsappPassLink.href = `https://wa.me/917400497400?text=${waText}`;
    }

    bookingForm.hidden = true;
    if (bookingPass) bookingPass.hidden = false;
    showToast("Appointment pass generated!");
  });

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
})();
