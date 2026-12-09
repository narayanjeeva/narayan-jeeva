// ==========================================================================
// 1. Theme Toggle
// ==========================================================================
const root = document.documentElement;
const themeToggle = document.getElementById("themeToggle");
const savedTheme = localStorage.getItem("theme");

if (savedTheme) {
  root.setAttribute("data-theme", savedTheme);
}

themeToggle?.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  root.setAttribute("data-theme", next);
  localStorage.setItem("theme", next);
});

// ==========================================================================
// 2. Scroll Progress Hairline
// ==========================================================================
const scrollProgress = document.getElementById("scrollProgress");
window.addEventListener("scroll", () => {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  if (scrollProgress) scrollProgress.style.width = `${pct}%`;
}, { passive: true });

// ==========================================================================
// 3. Mobile Navigation & Active Section Highlighting
// ==========================================================================
const menuToggle = document.getElementById("menuToggle");
const mobileMenu = document.getElementById("mobileMenu");

menuToggle?.addEventListener("click", () => {
  const isOpen = mobileMenu.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

mobileMenu?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mobileMenu.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
  });
});

const sections = document.querySelectorAll("main section[id]");
const navLinks = document.querySelectorAll(".nav-links a");

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute("id");
        navLinks.forEach((link) => {
          link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
        });
      }
    });
  },
  { rootMargin: "-40% 0px -55% 0px" }
);

sections.forEach((sec) => sectionObserver.observe(sec));

// ==========================================================================
// 4. Scroll Reveal
// ==========================================================================
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
);

document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

// ==========================================================================
// 5. Cursor Spotlight & Subtle 3D Tilt
// ==========================================================================
document.querySelectorAll(".spotlight").forEach((card) => {
  card.addEventListener("mousemove", (e) => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    card.style.setProperty("--my", `${e.clientY - rect.top}px`);
  });
});

if (window.matchMedia("(pointer: fine)").matches) {
  document.querySelectorAll("[data-tilt]").forEach((el) => {
    const intensity = el.classList.contains("hero-terminal") ? 11 : 8;
    el.addEventListener("mousemove", (e) => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      el.style.transform = `perspective(1000px) rotateX(${(-y * intensity).toFixed(2)}deg) rotateY(${(x * intensity).toFixed(2)}deg) translateZ(6px)`;
    });
    el.addEventListener("mouseleave", () => {
      el.style.transform = "";
    });
  });
}

// ==========================================================================
// 5B. Real-Time 3D Icosahedron & Depth Particle Engine (Canvas)
// ==========================================================================
const canvas3d = document.getElementById("hero3dCanvas");
if (canvas3d) {
  const ctx = canvas3d.getContext("2d");
  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize3D() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas3d.width = width * dpr;
    canvas3d.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize3D();
  window.addEventListener("resize", resize3D);

  // True 3D Icosahedron geometry
  const t = (1 + Math.sqrt(5)) / 2;
  const rawVerts = [
    [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
    [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
    [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1],
  ].map(([x, y, z]) => {
    const len = Math.hypot(x, y, z);
    return { x: x / len, y: y / len, z: z / len };
  });

  const icoEdges = [
    [0, 11], [0, 5], [0, 1], [0, 7], [0, 10],
    [1, 5], [5, 11], [11, 10], [10, 7], [7, 1],
    [3, 9], [3, 4], [3, 2], [3, 6], [3, 8],
    [4, 9], [2, 4], [6, 2], [8, 6], [9, 8],
    [4, 5], [2, 11], [6, 10], [8, 7], [9, 1],
    [5, 9], [11, 4], [10, 2], [7, 6], [1, 8],
  ];

  // 3D Starfield / Depth Particles
  const particles = Array.from({ length: 70 }, () => ({
    x: (Math.random() - 0.5) * 3.6,
    y: (Math.random() - 0.5) * 3.6,
    z: (Math.random() - 0.5) * 3.6,
    r: Math.random() * 1.8 + 0.8,
  }));

  let mouseX = 0;
  let mouseY = 0;
  let rotX = 0.3;
  let rotY = 0.5;

  window.addEventListener("mousemove", (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 1.2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 1.2;
  }, { passive: true });

  function rotatePoint(p, rx, ry) {
    // Rotate Y
    const cosY = Math.cos(ry);
    const sinY = Math.sin(ry);
    const x1 = p.x * cosY - p.z * sinY;
    const z1 = p.z * cosY + p.x * sinY;
    // Rotate X
    const cosX = Math.cos(rx);
    const sinX = Math.sin(rx);
    const y2 = p.y * cosX - z1 * sinX;
    const z2 = z1 * cosX + p.y * sinX;
    return { x: x1, y: y2, z: z2 };
  }

  function animate3D() {
    ctx.clearRect(0, 0, width, height);
    const isDark = root.getAttribute("data-theme") !== "light";
    const scrollShift = window.scrollY * 0.0008;

    rotY += 0.0035 + (mouseX * 0.02 - (rotY % 6.28) * 0.0001);
    rotX += 0.0018 + (mouseY * 0.015 - (rotX % 6.28) * 0.0001);

    const cx = width * 0.74;
    const cy = height * 0.48 - window.scrollY * 0.18;
    const scale = Math.min(width, height) * 0.25;
    const fov = 3.2;

    // Draw 3D Particles
    particles.forEach((p) => {
      const rp = rotatePoint(p, rotX * 0.4 + scrollShift, rotY * 0.5);
      const depth = fov / (fov + rp.z + 1.5);
      const px = width * 0.5 + rp.x * Math.min(width, height) * 0.45 * depth;
      const py = height * 0.5 + rp.y * Math.min(width, height) * 0.45 * depth;
      const alpha = Math.max(0.06, Math.min(0.65, depth * 0.55));

      ctx.beginPath();
      ctx.arc(px, py, p.r * depth * 1.4, 0, Math.PI * 2);
      ctx.fillStyle = isDark
        ? `rgba(140, 190, 255, ${alpha})`
        : `rgba(0, 113, 227, ${alpha * 0.65})`;
      ctx.fill();
    });

    // Project 3D Icosahedron Vertices
    const projected = rawVerts.map((v) => {
      const rv = rotatePoint(v, rotX + scrollShift, rotY);
      const depth = fov / (fov + rv.z);
      return {
        x: cx + rv.x * scale * depth,
        y: cy + rv.y * scale * depth,
        z: rv.z,
        depth,
      };
    });

    // Draw 3D Wireframe Edges with depth-based alpha
    icoEdges.forEach(([i, j]) => {
      const a = projected[i];
      const b = projected[j];
      const avgDepth = (a.depth + b.depth) * 0.5;
      const alpha = Math.max(0.08, Math.min(0.55, (avgDepth - 0.6) * 0.7));

      const grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
      if (isDark) {
        grad.addColorStop(0, `rgba(41, 151, 255, ${alpha})`);
        grad.addColorStop(1, `rgba(191, 90, 242, ${alpha})`);
      } else {
        grad.addColorStop(0, `rgba(0, 113, 227, ${alpha * 0.75})`);
        grad.addColorStop(1, `rgba(94, 92, 230, ${alpha * 0.75})`);
      }

      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = grad;
      ctx.lineWidth = Math.max(0.8, avgDepth * 1.6);
      ctx.stroke();
    });

    // Draw 3D Vertex Nodes
    projected.forEach((pt) => {
      const alpha = Math.max(0.18, Math.min(0.95, (pt.depth - 0.55) * 1.1));
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, Math.max(2, pt.depth * 3.4), 0, Math.PI * 2);
      ctx.fillStyle = isDark
        ? `rgba(255, 255, 255, ${alpha})`
        : `rgba(0, 113, 227, ${alpha})`;
      ctx.fill();
    });

    requestAnimationFrame(animate3D);
  }

  animate3D();
}

// ==========================================================================
// 6. Modal Controls
// ==========================================================================
document.querySelectorAll("[data-open-modal]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const id = btn.getAttribute("data-open-modal");
    const modal = document.getElementById(id);
    if (modal) {
      modal.classList.add("open");
      modal.setAttribute("aria-hidden", "false");
    }
  });
});

document.querySelectorAll("[data-close-modal]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const modal = btn.closest(".modal-backdrop");
    modal?.classList.remove("open");
    modal?.setAttribute("aria-hidden", "true");
  });
});

document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) {
      backdrop.classList.remove("open");
      backdrop.setAttribute("aria-hidden", "true");
    }
  });
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    document.querySelectorAll(".modal-backdrop.open").forEach((m) => {
      m.classList.remove("open");
      m.setAttribute("aria-hidden", "true");
    });
  }
});

// ==========================================================================
// 7. Interactive Demo 1: C & MASM Register Calculator
// ==========================================================================
const calcA = document.getElementById("calcA");
const calcB = document.getElementById("calcB");
const calcOp = document.getElementById("calcOp");
const asmTrace = document.getElementById("asmTrace");

function toHex16(n) {
  const val = ((n % 65536) + 65536) % 65536;
  return "0x" + val.toString(16).toUpperCase().padStart(4, "0");
}

function updateCalcDemo() {
  if (!calcA || !calcB || !calcOp || !asmTrace) return;
  const a = parseInt(calcA.value, 10) || 0;
  const b = parseInt(calcB.value, 10) || 0;
  const op = calcOp.value;

  let resText = "";
  let asmInstr = "";

  if (op === "ADD") {
    const r = a + b;
    asmInstr = `ADD AX, BX        ; AX = ${a} + ${b}`;
    resText = `${r} (${toHex16(r)})`;
  } else if (op === "SUB") {
    const r = a - b;
    asmInstr = `SUB AX, BX        ; AX = ${a} - ${b}`;
    resText = `${r} (${toHex16(r)})`;
  } else if (op === "MUL") {
    const r = a * b;
    asmInstr = `IMUL BX           ; DX:AX = AX * BX`;
    resText = `${r} (${toHex16(r)})`;
  } else if (op === "DIV") {
    if (b === 0) {
      asmInstr = `IDIV BX           ; ERROR: Divide by zero!`;
      resText = `Exception (#DE)`;
    } else {
      const q = Math.trunc(a / b);
      const rem = a % b;
      asmInstr = `CWD\nIDIV BX           ; AX = quotient, DX = remainder`;
      resText = `Quotient: ${q}, Remainder: ${rem}`;
    }
  }

  asmTrace.textContent =
`// C Call: masm_calc(${a}, ${b}, "${op}");
MOV AX, ${a}          ; Load Operand A (${toHex16(a)})
MOV BX, ${b}          ; Load Operand B (${toHex16(b)})
${asmInstr}
----------------------------------------
Result -> ${resText}`;
}

[calcA, calcB, calcOp].forEach((el) => el?.addEventListener("input", updateCalcDemo));
updateCalcDemo();

// ==========================================================================
// 8. Interactive Demo 2: MATLAB Social Network (Sets & Relations)
// ==========================================================================
const users = [
  { id: "A", name: "Alice", x: 75, y: 60 },
  { id: "B", name: "Bob", x: 245, y: 60 },
  { id: "C", name: "Carol", x: 245, y: 180 },
  { id: "D", name: "Dave", x: 75, y: 180 },
];

// Directed pairs stored as "A-B"
const relations = new Set(["A-B", "B-A", "B-C", "C-B", "A-C"]);
let selectedUser = null;

const networkSvg = document.getElementById("networkSvg");
const nodeSelector = document.getElementById("nodeSelector");
const relationStats = document.getElementById("relationStats");

function renderNetwork() {
  if (!networkSvg || !nodeSelector || !relationStats) return;

  // Render SVG edges & nodes
  let svgHtml = `<defs>
    <marker id="arrow" viewBox="0 0 10 10" refX="20" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#2997ff" />
    </marker>
  </defs>`;

  relations.forEach((pair) => {
    const [uId, vId] = pair.split("-");
    const u = users.find((x) => x.id === uId);
    const v = users.find((x) => x.id === vId);
    if (!u || !v || uId === vId) return;
    svgHtml += `<line x1="${u.x}" y1="${u.y}" x2="${v.x}" y2="${v.y}" stroke="#2997ff" stroke-width="2" stroke-opacity="0.75" marker-end="url(#arrow)" />`;
  });

  users.forEach((u) => {
    const isSel = selectedUser === u.id;
    svgHtml += `
      <g>
        <circle cx="${u.x}" cy="${u.y}" r="20" fill="${isSel ? "#2997ff" : "#1c1c1e"}" stroke="${isSel ? "#ffffff" : "#2997ff"}" stroke-width="2" />
        <text x="${u.x}" y="${u.y + 5}" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="700" font-family="Inter, sans-serif">${u.id}</text>
      </g>`;
  });

  networkSvg.innerHTML = svgHtml;

  // Render selector buttons
  nodeSelector.innerHTML = users
    .map(
      (u) =>
        `<button type="button" class="node-btn ${selectedUser === u.id ? "selected" : ""}" data-user="${u.id}">User ${u.id}</button>`
    )
    .join("");

  nodeSelector.querySelectorAll(".node-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-user");
      if (!selectedUser) {
        selectedUser = id;
      } else if (selectedUser === id) {
        selectedUser = null;
      } else {
        const key = `${selectedUser}-${id}`;
        if (relations.has(key)) relations.delete(key);
        else relations.add(key);
        selectedUser = null;
      }
      renderNetwork();
    });
  });

  // Compute set properties
  const reflexive = users.every((u) => relations.has(`${u.id}-${u.id}`));
  let symmetric = true;
  relations.forEach((pair) => {
    const [a, b] = pair.split("-");
    if (!relations.has(`${b}-${a}`)) symmetric = false;
  });

  let transitive = true;
  relations.forEach((p1) => {
    const [a, b] = p1.split("-");
    relations.forEach((p2) => {
      const [c, d] = p2.split("-");
      if (b === c && !relations.has(`${a}-${d}`)) transitive = false;
    });
  });

  const pairsList = Array.from(relations)
    .map((p) => `(${p.replace("-", ",")})`)
    .join(", ");

  relationStats.innerHTML =
`U = {A, B, C, D}<br>
R = { ${pairsList || "∅"} }<br><br>
Reflexive : <strong>${reflexive ? "Yes" : "No"}</strong><br>
Symmetric : <strong>${symmetric ? "Yes" : "No"}</strong><br>
Transitive: <strong>${transitive ? "Yes" : "No"}</strong>`;
}

renderNetwork();

// ==========================================================================
// 9. Copy Email Toast & Footer Year
// ==========================================================================
const copyEmailBtn = document.getElementById("copyEmailBtn");
const toast = document.getElementById("toast");
let toastTimer;

copyEmailBtn?.addEventListener("click", async () => {
  const email = copyEmailBtn.getAttribute("data-email") || "";
  try {
    await navigator.clipboard.writeText(email);
    showToast(`Copied ${email} to clipboard`);
  } catch {
    showToast(`Email: ${email}`);
  }
});

function showToast(msg) {
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

const yearEl = document.getElementById("year");
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}
