const gradeData = {
  all: [31.6, 15.7, 10.5, 5.3, 10.5, 10.5, 5.3, 10.5, 0],
  male: [0, 0, 0, 0, 0, 25, 12.5, 37.5, 25],
  female: [31.25, 6.25, 0, 6.25, 6.25, 12.5, 0, 12.5, 12.5]
};
const gradeLabels = ["A+", "A", "B+", "B", "C+", "C", "D+", "D", "F"];

const outcomeData = {
  male: [
    ["1.1", "Classify types of error", 45],
    ["1.2", "Clarify the rate of convergence", 45],
    ["2.1", "Compute errors and rates", 67],
    ["2.2", "Approximate nonlinear equations", 67],
    ["2.3", "Analyze difference and interpolation", 65],
    ["2.4", "Numerical differentiation", 55],
    ["2.5", "Numerical integration", 55],
    ["2.6", "Write computational code", 60],
    ["3.1", "Group discussion and management", 60]
  ],
  female: [
    ["1.1", "Classify types of error", 50],
    ["1.2", "Clarify the rate of convergence", 50],
    ["2.1", "Compute errors and rates", 68],
    ["2.2", "Approximate nonlinear equations", 68],
    ["2.3", "Analyze difference and interpolation", 67],
    ["2.4", "Numerical differentiation", 58],
    ["2.5", "Numerical integration", 58],
    ["2.6", "Write computational code", 62],
    ["3.1", "Group discussion and management", 62]
  ]
};

function renderGrades(section) {
  const chart = document.getElementById("grade-chart");
  chart.innerHTML = gradeData[section].map((value, index) => `
    <div class="grade-column">
      <span class="grade-value">${value ? value + "%" : "0"}</span>
      <div class="grade-bar" style="--bar-height:${Math.max(value * 3.1, 4)}px"></div>
      <span class="grade-name">${gradeLabels[index]}</span>
    </div>
  `).join("");
}

function renderOutcomes(sex) {
  const grid = document.getElementById("outcome-grid");
  grid.innerHTML = outcomeData[sex].map(([code, title, value]) => `
    <article class="outcome-card">
      <span class="outcome-code">CLO ${code}</span>
      <h3>${title}</h3>
      <div class="outcome-values">
        <strong class="actual">${value}%</strong>
        <span class="target">Target 70%</span>
      </div>
      <div class="outcome-track">
        <span class="${value < 70 ? "below" : ""}" style="--actual:${value}%"></span>
      </div>
    </article>
  `).join("");
}

renderGrades("all");
renderOutcomes("male");

document.querySelectorAll(".segment-button").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".segment-button").forEach(item => {
      item.classList.remove("active");
      item.setAttribute("aria-selected", "false");
    });
    button.classList.add("active");
    button.setAttribute("aria-selected", "true");
    renderGrades(button.dataset.section);
  });
});

document.querySelectorAll(".outcome-tab").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".outcome-tab").forEach(item => {
      item.classList.remove("active");
      item.setAttribute("aria-selected", "false");
    });
    button.classList.add("active");
    button.setAttribute("aria-selected", "true");
    renderOutcomes(button.dataset.sex);
  });
});

window.addEventListener("load", () => {
  setTimeout(() => {
    document.querySelector(".preloader").classList.add("done");
    document.querySelector(".hero").classList.add("ready");
  }, 450);
});

const topbar = document.querySelector(".topbar");
window.addEventListener("scroll", () => {
  topbar.classList.toggle("scrolled", window.scrollY > 40);
}, { passive: true });

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add("visible");
  });
}, { threshold: .16 });

document.querySelectorAll(".grades, .outcomes").forEach(section => observer.observe(section));

const navLinks = [...document.querySelectorAll(".nav-link")];
const sections = navLinks.map(link => document.querySelector(link.getAttribute("href"))).filter(Boolean);
const navObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    navLinks.forEach(link => link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id));
  });
}, { rootMargin: "-40% 0px -55%", threshold: 0 });
sections.forEach(section => navObserver.observe(section));

const counts = [...document.querySelectorAll(".count")];
const countObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const element = entry.target;
    const target = Number(element.dataset.count);
    const suffix = element.dataset.suffix || "";
    const start = performance.now();
    const duration = 900;
    const tick = now => {
      const progress = Math.min((now - start) / duration, 1);
      const value = Math.round(target * (1 - Math.pow(1 - progress, 3)));
      element.textContent = value + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    countObserver.unobserve(element);
  });
}, { threshold: .7 });
counts.forEach(count => countObserver.observe(count));
