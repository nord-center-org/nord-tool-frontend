// A apresentação progressiva já tem os três passos no HTML caso JS falhe.
const controls = document.querySelector(".demo-controls");
const buttons = [...document.querySelectorAll("[data-demo]")];
const panels = [...document.querySelectorAll("[data-panel]")];

function showStep(stepId) {
  if (!panels.some((panel) => panel.id === stepId)) return;
  for (const button of buttons) {
    button.setAttribute("aria-pressed", String(button.dataset.demo === stepId));
  }
  for (const panel of panels) panel.hidden = panel.id !== stepId;
}
if (controls && buttons.length === panels.length && buttons.length > 0 &&
    buttons.every((button) => panels.some((panel) => panel.id === button.dataset.demo))) {
  controls.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-demo]");
    if (button && controls.contains(button)) showStep(button.dataset.demo);
  });
  showStep(buttons[0].dataset.demo);
  controls.hidden = false;
}
