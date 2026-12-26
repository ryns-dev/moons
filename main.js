if (typeof CONFIG === "undefined") {
  document.body.insertAdjacentHTML("afterbegin", "<p>config.js tidak termuat. Cek file itu sudah ikut diupload.</p>");
}

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const rupiah = n => "Rp " + n.toLocaleString("id-ID");
const diam = matchMedia("(prefers-reduced-motion: reduce)").matches;

if (window.chrome) document.documentElement.classList.add("bias");

const linkWa = (nomor, pesan) => `https://wa.me/${nomor}?text=${encodeURIComponent(pesan)}`;
$$("[data-bot]").forEach(a => (a.href = linkWa(CONFIG.nomorBot, ".menu")));


document.querySelector("#cair feTurbulence")?.setAttribute("numOctaves", "1");


function jeli(el) {
  if (diam) return;
  let x = 0, y = 0, vx = 0, vy = 0, tx = 0, ty = 0, awal = null, jalan = false;

  function gerak() {

    const kuat = awal ? 0.4 : 0.14;
    const redam = awal ? 0.55 : 0.82;
    vx = (vx + (tx - x) * kuat) * redam;
    vy = (vy + (ty - y) * kuat) * redam;
    x += vx;
    y += vy;
    const lar = Math.min(Math.abs(vx) / 140, 0.06);
    const tin = Math.min(Math.abs(vy) / 140, 0.06);
    el.style.transform = `translate(${x}px, ${y}px) scale(${1 + lar - tin}, ${1 + tin - lar})`;
    jalan = Math.abs(vx) + Math.abs(vy) + Math.abs(tx - x) + Math.abs(ty - y) > 0.1;
    if (jalan) requestAnimationFrame(gerak);
    else el.style.transform = "";
  }
  const mulai = () => { if (!jalan) { jalan = true; gerak(); } };

  el.addEventListener("pointerdown", e => {
    awal = [e.clientX, e.clientY];
    document.body.classList.add("ditarik");
  });
  el.addEventListener("pointermove", e => {
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", e.clientX - r.left + "px");
    el.style.setProperty("--my", e.clientY - r.top + "px");
    if (!awal) return;
    tx = (e.clientX - awal[0]) * 0.25;
    ty = (e.clientY - awal[1]) * 0.25;
    mulai();
  });
  ["pointerup", "pointercancel", "pointerleave"].forEach(n =>
    el.addEventListener(n, () => { document.body.classList.remove("ditarik"); awal = null; tx = ty = 0; mulai(); })
  );
}

const daftar = $("#daftar");

if (daftar) {
  let jenis = "sewa";
  let periode = "Bulanan";

  function tampil() {
    const paket = jenis === "sewa"
      ? CONFIG.sewa[periode]
      : [{ harga: CONFIG.premium[periode] }];

    daftar.innerHTML = paket.map(p => {
      const nama = jenis === "sewa" ? `Sewa bot ${periode.toLowerCase()}` : `Premium ${periode.toLowerCase()}`;
      const info = p.grup ? `Maksimal ${p.grup} grup` : "Akses fitur premium untuk nomor kamu";
      const pesan = `Halo kak, saya mau order:\n*${nama} Moons ChatBot*\n${info}\nHarga: ${rupiah(p.harga)}\n\n` +
        (p.grup ? "Link grup saya: " : "Nomor yang mau dipremium: ");
      return `<article class="kaca kartu">
        <h3>${nama}</h3>
        <p class="harga">${rupiah(p.harga)}</p>
        <p>${info}</p>
        <a class="tombol biru" target="_blank" rel="noopener" data-pesan="${encodeURIComponent(pesan)}" href="#">Beli sekarang</a>
      </article>`;
    }).join("");
    $$(".kartu", daftar).forEach(jeli);
  }

  daftar.addEventListener("click", e => {
    const tombol = e.target.closest("[data-pesan]");
    if (!tombol) return;
    if (!CONFIG.nomorOwner) {
      e.preventDefault();
      alert("Nomor owner belum diisi di config.js");
      return;
    }
    tombol.href = linkWa(CONFIG.nomorOwner, decodeURIComponent(tombol.dataset.pesan));
  });

  $$(".tab").forEach(tab => {
    const tombol = $$("button", tab);
    const gel = $("i", tab);
    let aktif = 0, geser = false, lama = 0;

    function pilih(i) {
      aktif = i;
      gel.style.transition = "";
      gel.style.transform = `translateX(${i * 100}%)`;
      tombol.forEach((b, n) => b.setAttribute("aria-pressed", n === i));
      const nilai = tombol[i].dataset.v;
      if (tab.id === "jenis") jenis = nilai === "Premium" ? "premium" : "sewa";
      else periode = nilai;
      tampil();
    }

    tombol.forEach((b, i) => b.addEventListener("click", () => pilih(i)));
    tab.addEventListener("pointerdown", e => (lama = e.clientX));
    tab.addEventListener("pointermove", e => {
      if (!e.buttons || (!geser && Math.abs(e.clientX - lama) < 6)) return;
      geser = true;
      tab.setPointerCapture(e.pointerId);
      const r = tab.getBoundingClientRect();
      const lebar = gel.offsetWidth;
      const pos = Math.max(0, Math.min(e.clientX - r.left - lebar / 2, r.width - lebar - 10));
      const tarik = Math.min(Math.abs(e.clientX - lama) / 40, 0.35);
      gel.style.transition = "none";
      gel.style.transform = `translateX(${pos}px) scale(${1 + tarik}, ${1.12 - tarik / 2})`;
      lama = e.clientX;
    });
    tab.addEventListener("pointercancel", () => { geser = false; pilih(aktif); });
    tab.addEventListener("pointerup", e => {
      if (!geser) return;
      geser = false;
      const r = tab.getBoundingClientRect();
      const i = Math.floor(((e.clientX - r.left) / r.width) * tombol.length);
      pilih(Math.max(0, Math.min(i, tombol.length - 1)));
    });
    tombol.forEach((b, n) => b.setAttribute("aria-pressed", n === aktif));
  });
  tampil();
}


const pantau = new IntersectionObserver(list => {
  list.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add("muncul");
    pantau.unobserve(e.target);
  });
}, { threshold: 0.08 });
$$("main section > *, .jalan").forEach(el => {
  el.classList.add("samar");
  pantau.observe(el);
});

$$(".kaca:not(.tab)").forEach(jeli);
