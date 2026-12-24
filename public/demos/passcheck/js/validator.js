// ============================================================
// Passcheck: the page. Scoring lives in strength.js.
// Runs entirely in the browser. Nothing is sent or stored.
// ============================================================

const $ = (id) => document.getElementById(id);
const els = {
  input: $("password"),
  toggle: $("toggleVisibility"),
  eye: $("eyeIcon"),
  fill: $("meterFill"),
  label: $("strengthLabel"),
  score: $("scoreText"),
  crackTime: $("crackTime"),
  found: $("found"),
  rules: document.querySelectorAll(".rule"),
};

const FINDINGS = {
  "common password": "a common password",
  "word or name": "looks like a word or name",
  sequence: "a sequence",
  repeat: "a repeat",
  year: "a year",
  date: "a date",
};

function render() {
  const pw = els.input.value;
  const result = checkPassword(pw);
  const key = result.level ? `is-${result.level.key}` : "";

  els.fill.style.width = `${(result.score / LEVELS.length) * 100}%`;
  els.fill.className = `meter__fill ${key}`;
  els.label.textContent = result.level ? result.level.label : "Enter a password";
  els.label.className = `meter__label ${key}`;
  els.score.textContent = pw ? `${result.score}/${LEVELS.length}` : "";
  els.crackTime.textContent = pw ? `Time to crack: ${formatDuration(result.seconds)}` : "";

  els.rules.forEach((li) => {
    const passed = result.rules[li.dataset.rule];
    li.classList.toggle("is-pass", Boolean(pw) && passed);
    li.classList.toggle("is-fail", Boolean(pw) && !passed);
  });

  // Say what a cracker would spot, so the level makes sense.
  els.found.replaceChildren(
    ...result.pieces
      .filter((p) => FINDINGS[p.why] && p.text.length > 2)
      .map((p) => {
        const li = document.createElement("li");
        const text = document.createElement("b");
        text.textContent = p.text; // typed text is only ever set as text, never as HTML
        li.append(text, ` ${FINDINGS[p.why]}`);
        return li;
      })
  );
}

const EYE_OPEN =
  '<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="12" r="3"/>';
const EYE_CLOSED =
  '<path d="M3 3l18 18M10.6 10.6a3 3 0 004.24 4.24M9.9 4.24A11 11 0 0112 4c7 0 11 7 11 7a13.4 13.4 0 01-3.15 3.94M6.1 6.1A13.4 13.4 0 001 12s4 7 11 7a10.9 10.9 0 004.9-1.15" stroke-linecap="round" stroke-linejoin="round"/>';

els.toggle.addEventListener("click", () => {
  const show = els.input.type === "password";
  els.input.type = show ? "text" : "password";
  els.eye.innerHTML = show ? EYE_CLOSED : EYE_OPEN;
  els.toggle.setAttribute("aria-label", show ? "Hide password" : "Show password");
});

document.querySelectorAll("[data-try]").forEach((button) =>
  button.addEventListener("click", () => {
    els.input.value = button.dataset.try;
    if (els.input.type === "password") els.toggle.click();
    render();
  })
);

els.input.addEventListener("input", render);
render();
