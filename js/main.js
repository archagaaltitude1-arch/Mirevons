const nav = document.querySelector("#site-nav");
const burger = document.querySelector(".burger");
const header = document.querySelector(".site-header");

function setMenu(open) {
  nav.classList.toggle("is-open", open);
  burger.classList.toggle("is-open", open);
  burger.setAttribute("aria-expanded", String(open));
  burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  document.body.classList.toggle("nav-lock", open);
}

burger.addEventListener("click", () => {
  setMenu(!nav.classList.contains("is-open"));
});

nav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMenu(false));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav.classList.contains("is-open")) setMenu(false);
});

const navItems = [...nav.querySelectorAll("a[data-nav]")];

function sectionTop(id) {
  const section = document.getElementById(id);
  if (!section) return 0;
  return section.getBoundingClientRect().top + window.scrollY;
}

function spy() {
  const line = window.scrollY + 140;
  let current = navItems[0];
  navItems.forEach((item) => {
    const id = item.getAttribute("href").slice(1);
    if (sectionTop(id) <= line) current = item;
  });
  navItems.forEach((item) => {
    const active = item === current;
    item.classList.toggle("is-current", active);
    if (active) item.setAttribute("aria-current", "true");
    else item.removeAttribute("aria-current");
  });
  header.classList.toggle("is-stuck", window.scrollY > 8);
}

spy();
window.addEventListener("scroll", spy, { passive: true });

const form = document.getElementById("quote-form");
const card = document.getElementById("quote-card");
const success = card.querySelector(".form-success");
const interestSelect = form.elements.interest;

document.querySelectorAll("[data-interest]").forEach((link) => {
  link.addEventListener("click", () => {
    interestSelect.value = link.dataset.interest;
    interestSelect.removeAttribute("aria-invalid");
    const err = document.getElementById("err-interest");
    if (err) err.textContent = "";
  });
});

const track = document.getElementById("testimonial-track");
const prevTestimonials = document.querySelector(".testimonial-prev");
const nextTestimonials = document.querySelector(".testimonial-next");

function testimonialStep() {
  const card = track.querySelector(".quote");
  return card.getBoundingClientRect().width + 16;
}

function updateTestimonialArrows() {
  const max = track.scrollWidth - track.clientWidth - 2;
  prevTestimonials.disabled = track.scrollLeft <= 2;
  nextTestimonials.disabled = track.scrollLeft >= max;
}

prevTestimonials.addEventListener("click", () => {
  track.scrollBy({ left: -testimonialStep(), behavior: "smooth" });
});

nextTestimonials.addEventListener("click", () => {
  track.scrollBy({ left: testimonialStep(), behavior: "smooth" });
});

track.addEventListener("scroll", updateTestimonialArrows, { passive: true });
window.addEventListener("resize", updateTestimonialArrows);
updateTestimonialArrows();

const rules = {
  name: (value) => value.trim().length >= 2 || "Enter your name",
  email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) || "Enter a work email",
  company: (value) => value.trim().length >= 2 || "Enter your company",
  interest: (value) => value !== "" || "Choose a topic",
  message: (value) => value.trim().length >= 10 || "Tell us a little more (at least 10 characters)",
};

function clearField(field) {
  field.removeAttribute("aria-invalid");
  const err = document.getElementById("err-" + field.name);
  if (err) err.textContent = "";
}

form.addEventListener("input", (event) => {
  if (event.target.name && rules[event.target.name]) clearField(event.target);
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (form.website.value) return;

  let firstInvalid = null;
  Object.entries(rules).forEach(([name, rule]) => {
    const field = form.elements[name];
    const result = rule(field.value);
    const err = document.getElementById("err-" + name);
    if (result !== true) {
      field.setAttribute("aria-invalid", "true");
      err.textContent = result;
      if (!firstInvalid) firstInvalid = field;
    } else {
      clearField(field);
    }
  });

  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }

  const data = {
    name: form.name.value.trim(),
    email: form.email.value.trim(),
    company: form.company.value.trim(),
    interest: form.interest.value,
    message: form.message.value.trim(),
  };

  card.dataset.payload = JSON.stringify(data);
  card.querySelector("[data-who]").textContent = data.name;
  card.querySelector("[data-what]").textContent = data.interest;
  card.classList.add("is-sent");
  success.hidden = false;

  const heading = card.querySelector(".form-success h3");
  heading.tabIndex = -1;
  heading.focus();
});

card.querySelector("[data-mailto]").addEventListener("click", () => {
  const data = JSON.parse(card.dataset.payload || "{}");
  const body = [
    "Name: " + data.name,
    "Email: " + data.email,
    "Company: " + data.company,
    "Interest: " + data.interest,
    "",
    data.message,
  ].join("\n");
  window.location.href =
    "mailto:help@mirevons.net?subject=" +
    encodeURIComponent("Mirevons demo — " + data.interest) +
    "&body=" +
    encodeURIComponent(body);
});

card.querySelector("[data-reset]").addEventListener("click", () => {
  form.reset();
  card.classList.remove("is-sent");
  success.hidden = true;
  form.querySelectorAll("[aria-invalid]").forEach((field) => field.removeAttribute("aria-invalid"));
  form.querySelectorAll(".field-error").forEach((err) => {
    err.textContent = "";
  });
  form.name.focus();
});

const ideaForm = document.getElementById("idea-form");
const ideaInput = document.getElementById("idea-input");
const ideaSubmit = document.getElementById("idea-submit");
const ideaStatus = document.getElementById("idea-status");
const ideaBrief = document.getElementById("idea-brief");
const ideaTitle = document.getElementById("idea-title");
const ideaSource = document.getElementById("idea-source");
const ideaRaw = document.getElementById("idea-raw");
const ideaFields = {
  register: ideaBrief.querySelector('[data-key="register"]'),
  benchmark: ideaBrief.querySelector('[data-key="benchmark"]'),
  metrics: ideaBrief.querySelector('[data-key="metrics"]'),
  compare: ideaBrief.querySelector('[data-key="compare"]'),
  review: ideaBrief.querySelector('[data-key="review"]'),
};
const ideaPlaceholders = {
  title: "Your demo idea appears here",
  register: "The model version that goes on the record.",
  benchmark: "The shared set the next run must use.",
  metrics: "What the evaluation record should store.",
  compare: "How this version is set beside the last one.",
  review: "The note a reviewer leaves on the run.",
};
const ideaLabels = ["Title", "Register", "Benchmark", "Metrics", "Compare", "Review"];
const ideaSystem = [
  "Draft one evaluation demo for a model workspace.",
  "Use exactly these six lines and no other text:",
  "Title: short name",
  "Register: model version to record",
  "Benchmark: shared dataset or task",
  "Metrics: two or three metrics",
  "Compare: how to set it beside the previous version",
  "Review: one reviewer note",
  "One sentence per line. No markdown.",
].join(" ");

let ideaRequest = null;

function parseIdea(text) {
  const pattern = new RegExp("(" + ideaLabels.join("|") + ")\\s*:", "g");
  const marks = [...text.matchAll(pattern)];
  const brief = {};
  marks.forEach((mark, index) => {
    const start = mark.index + mark[0].length;
    const end = index + 1 < marks.length ? marks[index + 1].index : text.length;
    brief[mark[1].toLowerCase()] = text.slice(start, end).replace(/\s+/g, " ").trim();
  });
  const open = marks.length ? marks[marks.length - 1][1].toLowerCase() : "";
  return { brief, open, labeled: marks.length };
}

function paintIdea(text, done) {
  const { brief, open, labeled } = parseIdea(text);
  const useRaw = done && labeled < 3;
  ideaTitle.textContent = brief.title || (done ? ideaPlaceholders.title : "");
  Object.entries(ideaFields).forEach(([key, node]) => {
    node.textContent = brief[key] || (done ? ideaPlaceholders[key] : "");
    node.classList.toggle("is-writing", !done && open === key);
    node.classList.toggle("is-placeholder", !brief[key]);
  });
  ideaTitle.classList.toggle("is-writing", !done && (open === "title" || open === ""));
  ideaTitle.classList.toggle("is-placeholder", !brief.title);
  ideaRaw.hidden = !useRaw;
  ideaRaw.textContent = useRaw ? text.trim() : "";
  ideaBrief.classList.toggle("is-raw", useRaw);
}

function resetIdea() {
  ideaTitle.textContent = "";
  ideaTitle.classList.add("is-writing");
  ideaTitle.classList.remove("is-placeholder");
  Object.values(ideaFields).forEach((node) => {
    node.textContent = "";
    node.classList.remove("is-writing", "is-placeholder");
  });
  ideaRaw.hidden = true;
  ideaRaw.textContent = "";
  ideaBrief.classList.remove("is-idle", "is-raw");
  ideaBrief.classList.add("is-running");
  ideaBrief.setAttribute("aria-busy", "true");
}

async function generateIdea(prompt) {
  if (ideaRequest) ideaRequest.abort();
  const controller = new AbortController();
  ideaRequest = controller;
  ideaSubmit.disabled = true;
  ideaStatus.textContent = "Writing the brief…";
  ideaSource.textContent = "Live";
  resetIdea();

  const url =
    "https://text.pollinations.ai/" +
    encodeURIComponent(prompt) +
    "?model=openai&stream=true&temperature=0.7&seed=" +
    Math.floor(Math.random() * 100000) +
    "&system=" +
    encodeURIComponent(ideaSystem);

  let text = "";
  let raw = "";

  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok || !response.body) throw new Error("The generator did not respond.");
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value, { stream: true });
      raw += chunk;
      buffer += chunk;
      const lines = buffer.split("\n");
      buffer = lines.pop();
      lines.forEach((line) => {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data:")) return;
        const data = trimmed.slice(5).trim();
        if (!data || data === "[DONE]") return;
        try {
          const json = JSON.parse(data);
          const delta = json.choices && json.choices[0] && json.choices[0].delta;
          if (delta && delta.content) {
            text += delta.content;
            paintIdea(text, false);
          }
          if (json.model) ideaSource.textContent = "Live";
        } catch (error) {
          /* ignore a partial event */
        }
      });
    }

    if (!text && raw.trim() && raw.indexOf("data:") === -1) text = raw.trim();
    if (!text) throw new Error("The generator returned an empty brief.");
    paintIdea(text, true);
    ideaBrief.classList.remove("is-running");
    ideaBrief.setAttribute("aria-busy", "false");
    ideaSource.textContent = "Ready";
    ideaStatus.textContent = "Demo idea ready. Check it before a real review.";
  } catch (error) {
    if (error.name === "AbortError") return;
    ideaBrief.classList.remove("is-running");
    ideaBrief.classList.add("is-idle");
    ideaBrief.setAttribute("aria-busy", "false");
    ideaSource.textContent = "Unavailable";
    ideaStatus.textContent = "The generator didn’t respond. Try again in a moment.";
    ideaTitle.textContent = ideaPlaceholders.title;
    ideaTitle.classList.add("is-placeholder");
    ideaTitle.classList.remove("is-writing");
    Object.entries(ideaFields).forEach(([key, node]) => {
      if (!node.textContent) {
        node.textContent = ideaPlaceholders[key];
        node.classList.add("is-placeholder");
      }
      node.classList.remove("is-writing");
    });
  } finally {
    if (ideaRequest === controller) {
      ideaSubmit.disabled = false;
      ideaRequest = null;
    }
  }
}

ideaForm.querySelectorAll("[data-idea]").forEach((chip) => {
  chip.addEventListener("click", () => {
    ideaInput.value = chip.dataset.idea;
    ideaForm.querySelectorAll("[data-idea]").forEach((item) => {
      item.classList.toggle("is-selected", item === chip);
    });
    generateIdea(chip.dataset.idea);
  });
});

ideaForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const prompt = ideaInput.value.trim();
  if (prompt.length < 8) {
    ideaStatus.textContent = "Describe the model in a few more words.";
    ideaInput.focus();
    return;
  }
  ideaForm.querySelectorAll("[data-idea]").forEach((chip) => {
    chip.classList.toggle("is-selected", chip.dataset.idea === prompt);
  });
  generateIdea(prompt);
});
