const defaultTeams = [
  ["Arsenal", "ARS"], ["Chelsea", "CHE"], ["Liverpool", "LIV"], ["Man United", "MUN"],
  ["Man City", "MCI"], ["Totteham", "TOT"], ["Bayern Munich", "BAY"], ["Dortmund", "BVB"],
  ["PSG", "PSG"], ["Real Madrid", "RMA"], ["Barcelona", "BAR"], ["Atletico Madrid", "ATM"],
  ["Inter Milan", "INT"], ["Juventus", "JUV"], ["Anh", "ENG"], ["Pháp", "FRA"],
  ["Đức", "GER"], ["Bỉ", "BEL"], ["Hà Lan", "NED"], ["Ý", "ITA"],
  ["Tây Ban Nha", "ESP"], ["Bồ Đào Nha", "POR"], ["Argentina", "ARG"], ["Brasil", "BRA"],
  ["Đội bóng yêu thích"], ["Đội bóng người khác chọn"]
].map(([name, logo]) => ({ name, logo }));
const colors = ["#f06c52", "#17384a", "#d8f45a", "#e3a940", "#78b7b1", "#d85d7a", "#3d7890", "#f09b62"];
const logoColors = ["#e30613", "#034694", "#c8102e", "#da291c", "#6cabdd", "#132257", "#dc052d", "#fbe122", "#004170", "#febd00", "#a50044", "#ce3524", "#010e80", "#111111", "#d71920", "#1e3a8a", "#111111", "#ed1c24", "#ed1c24", "#006847", "#fcbf49", "#c8102e", "#75aadb", "#75aadb"];
const logoImages = new Map();

const canvas = document.querySelector("#wheel");
const context = canvas.getContext("2d");
const spinButton = document.querySelector("#spin-button");
const teamForm = document.querySelector("#team-form");
const teamInput = document.querySelector("#team-input");
const teamList = document.querySelector("#team-list");
const resultBar = document.querySelector("#result-bar");
const resultText = document.querySelector("#result-text");
const resultBadge = document.querySelector("#result-badge");
const teamCount = document.querySelector("#team-count-stat");
const spinCount = document.querySelector("#spin-count-stat");
const resetButton = document.querySelector("#reset-button");
const shuffleButton = document.querySelector("#shuffle-button");
const wheelWrap = document.querySelector(".wheel-wrap");
const winnerModal = document.querySelector("#winner-modal");
const winnerLogo = document.querySelector("#winner-logo");
const winnerTitle = document.querySelector("#winner-title");
const keepTeamButton = document.querySelector("#keep-team");
const removeTeamButton = document.querySelector("#remove-team");
const modalClose = document.querySelector("#modal-close");

let teams = [...defaultTeams];
let rotation = 0;
let spins = 0;
let isSpinning = false;
let winnerIndex = -1;

function getTeamName(team) {
  return typeof team === "string" ? team : team.name;
}

function drawCrest(x, y, size, label, color) {
  context.save();
  context.translate(x, y);
  context.beginPath();
  context.moveTo(-size * .72, -size * .72);
  context.lineTo(size * .72, -size * .72);
  context.lineTo(size * .62, size * .42);
  context.lineTo(0, size * .82);
  context.lineTo(-size * .62, size * .42);
  context.closePath();
  context.fillStyle = color;
  context.fill();
  context.lineWidth = Math.max(2, size * .11);
  context.strokeStyle = "#fffdf8";
  context.stroke();
  context.beginPath();
  context.moveTo(-size * .54, -size * .42);
  context.lineTo(size * .54, -size * .42);
  context.lineWidth = Math.max(1, size * .06);
  context.strokeStyle = "rgba(255, 253, 248, .85)";
  context.stroke();
  context.fillStyle = "#fffdf8";
  context.font = `800 ${Math.max(8, size * .46)}px 'Barlow Condensed'`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(label, 0, size * .12);
  context.restore();
}

function drawLogo(team, x, y, size, index) {
  const image = logoImages.get(team.logo);
  if (image) {
    context.save();
    context.globalAlpha = 0.98;
    const scale = Math.min(size / image.naturalWidth, size / image.naturalHeight);
    const width = image.naturalWidth * scale;
    const height = image.naturalHeight * scale;
    context.drawImage(image, x - width / 2, y - height / 2, width, height);
    context.restore();
    return;
  }
  drawCrest(x, y, size / 2, team.logo, logoColors[index % logoColors.length]);
}

function loadLogos() {
  defaultTeams.forEach((team) => {
    const image = new Image();
    image.onload = () => {
      logoImages.set(team.logo, image);
      drawWheel();
    };
    image.src = `assets/logos/${team.logo.toLowerCase()}.png`;
  });
}

function drawWheel() {
  const center = canvas.width / 2;
  const radius = center - 9;
  const slice = (Math.PI * 2) / teams.length;
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.save();
  context.translate(center, center);

  teams.forEach((team, index) => {
    const start = index * slice - Math.PI / 2;
    const end = start + slice;
    context.beginPath();
    context.moveTo(0, 0);
    context.arc(0, 0, radius, start, end);
    context.closePath();
    context.fillStyle = colors[index % colors.length];
    context.fill();
    context.strokeStyle = "rgba(255, 253, 248, .8)";
    context.lineWidth = 3;
    context.stroke();

    context.save();
    const textAngle = start + slice / 2;
    const normalizedAngle = (textAngle + Math.PI * 2) % (Math.PI * 2);
    context.rotate(textAngle);
    context.fillStyle = index % colors.length === 2 ? "#101820" : "#fffdf8";
    context.font = `700 ${Math.max(13, Math.min(22, 260 / teams.length))}px 'DM Sans'`;
    const teamName = getTeamName(team);
    const displayName = team.logo || (teamName.length > 8 ? `${teamName.slice(0, 7)}...` : teamName);
    if (team.logo) {
      drawLogo(team, radius - 25, 0, teams.length > 16 ? 34 : 46, index);
    }
    context.fillStyle = index % colors.length === 2 ? "#101820" : "#fffdf8";
    context.font = `700 ${Math.max(11, Math.min(22, 260 / teams.length))}px 'DM Sans'`;
    if (normalizedAngle > Math.PI / 2 && normalizedAngle < Math.PI * 1.5) {
      context.rotate(Math.PI);
      context.textAlign = "left";
      context.fillText(displayName, -(radius - (team.logo ? 58 : 22)), 7);
    } else {
      context.textAlign = "right";
      context.fillText(displayName, radius - (team.logo ? 58 : 22), 7);
    }
    context.restore();
  });
  context.restore();
}

function renderTeams() {
  teamList.innerHTML = "";
  teams.forEach((team, index) => {
    const teamName = getTeamName(team);
    const item = document.createElement("div");
    item.className = "team-item";
    item.style.animationDelay = `${index * 35}ms`;
    item.innerHTML = `${team.logo ? `<span class="team-logo" style="--logo-color: ${logoColors[index % logoColors.length]}">${team.logo}</span>` : ""}<span class="team-number">${String(index + 1).padStart(2, "0")}</span><span class="team-name"></span><button class="delete-team" type="button" aria-label="Xóa ${teamName}">×</button>`;
    item.querySelector(".team-name").textContent = teamName;
    item.querySelector(".delete-team").addEventListener("click", () => removeTeam(index));
    teamList.appendChild(item);
  });
  teamCount.textContent = teams.length;
  drawWheel();
}

function addTeam(name) {
  const cleanName = name.trim();
  if (!cleanName || teams.length >= 32 || teams.some((team) => getTeamName(team).toLowerCase() === cleanName.toLowerCase())) return;
  teams.push({ name: cleanName });
  teamInput.value = "";
  renderTeams();
  teamInput.focus();
}

function removeTeam(index) {
  if (teams.length <= 2) return;
  teams.splice(index, 1);
  renderTeams();
}

function shuffleTeams() {
  if (isSpinning) return;
  closeWinnerModal();
  for (let index = teams.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [teams[index], teams[randomIndex]] = [teams[randomIndex], teams[index]];
  }
  rotation = 0;
  winnerIndex = -1;
  canvas.style.transition = "none";
  canvas.style.transform = "rotate(0rad)";
  resultText.textContent = "Đội đã được xốc lại. Sẵn sàng quay!";
  resultBadge.textContent = "—";
  renderTeams();
}

function closeWinnerModal() {
  winnerModal.hidden = true;
}

function showWinnerModal(team, index) {
  winnerIndex = index;
  const image = team.logo ? logoImages.get(team.logo) : null;
  winnerLogo.hidden = !image;
  if (image) winnerLogo.src = image.src;
  winnerTitle.textContent = getTeamName(team);
  removeTeamButton.disabled = teams.length <= 2;
  removeTeamButton.textContent = teams.length <= 2 ? "Cần giữ lại 2 đội" : "Xóa khỏi danh sách";
  winnerModal.hidden = false;
  modalClose.focus();
}

function spin() {
  if (isSpinning || teams.length < 2) return;
  isSpinning = true;
  spinButton.disabled = true;
  wheelWrap.classList.add("is-spinning");
  resultText.textContent = "Vòng xoay đang chọn...";
  resultBadge.textContent = "...";
  resultBar.classList.remove("is-winner");

  const winnerIndex = Math.floor(Math.random() * teams.length);
  const slice = (Math.PI * 2) / teams.length;
  const target = -(winnerIndex * slice + slice / 2);
  const current = rotation % (Math.PI * 2);
  const correction = target - current;
  rotation += Math.PI * 2 * (5 + Math.floor(Math.random() * 3)) + correction;
  canvas.style.transition = "transform 5.2s cubic-bezier(.08,.82,.14,1)";
  canvas.style.transform = `rotate(${rotation}rad)`;

  window.setTimeout(() => {
    const winner = teams[winnerIndex];
    resultText.textContent = `${getTeamName(winner)} được chọn!`;
    resultBadge.textContent = `#${String(winnerIndex + 1).padStart(2, "0")}`;
    resultBar.classList.add("is-winner");
    spins += 1;
    spinCount.textContent = spins;
    isSpinning = false;
    spinButton.disabled = false;
    showWinnerModal(winner, winnerIndex);
    wheelWrap.classList.remove("is-spinning");
  }, 5300);
}

teamForm.addEventListener("submit", (event) => { event.preventDefault(); addTeam(teamInput.value); });
spinButton.addEventListener("click", spin);
shuffleButton.addEventListener("click", shuffleTeams);
keepTeamButton.addEventListener("click", closeWinnerModal);
modalClose.addEventListener("click", closeWinnerModal);
removeTeamButton.addEventListener("click", () => { if (winnerIndex >= 0 && teams.length > 2) { removeTeam(winnerIndex); closeWinnerModal(); } });
winnerModal.addEventListener("click", (event) => { if (event.target === winnerModal) closeWinnerModal(); });
resetButton.addEventListener("click", () => { closeWinnerModal(); wheelWrap.classList.remove("is-spinning"); teams = [...defaultTeams]; rotation = 0; winnerIndex = -1; canvas.style.transition = "none"; canvas.style.transform = "rotate(0rad)"; resultText.textContent = "Sẵn sàng chọn đội đầu tiên?"; resultBadge.textContent = "—"; renderTeams(); });
document.addEventListener("keydown", (event) => { if (event.key === "Escape" && !winnerModal.hidden) { closeWinnerModal(); return; } if (event.code === "Space" && document.activeElement !== teamInput && winnerModal.hidden) { event.preventDefault(); spin(); } });
window.addEventListener("resize", drawWheel);
renderTeams();
loadLogos();
