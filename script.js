const canvas = document.getElementById("wheel");
const ctx = canvas.getContext("2d");
const spinBtn = document.getElementById("spinBtn");
const resetBtn = document.getElementById("resetBtn");
const namesInput = document.getElementById("namesInput");
const visualList = document.getElementById("visualList");
const winnerNameDisplay = document.getElementById("winnerName");

// Tələbələr - Default (10 nəfər)
const defaultNames = [
  "Rais",
  "Vüsalə",
  "Tutu",
  "Nurcahan",
  "Cəfər",
  "Rafiq",
  "Rəsul",
  "MirƏziz",
  "Ramazan",
  "Rəhman",
];


let names = [];
let availableIndices = []; // Hələ seçilməmiş indekslər
let currentRotation = 0; // Toplam fırlanma bucağı
let isSpinning = false; // tez-tez klikin qarşısını almaq üçün

// Rəng Palitra (best colors)
const colors = [
  "#EF476F",
  "#FFD166",
  "#FF9F1C",
  "#118AB2",
  "#E71D36",
  "#9D4EDD",
  "#2EC4B6",
  "#201cffff",
  "#073B4C",
  "#F72585",
];


function init() {
  namesInput.value = defaultNames.join("\n");
  loadNames();
}

// Adları yaz və Siyahını qur
function loadNames() {
  const rawText = namesInput.value;
  names = rawText.split("\n").filter((n) => n.trim() !== "");
  availableIndices = names.map((_, index) => index); // [0, 1, 2, ... 9]
  updateVisualList();
  drawWheel();
}

function updateVisualList() {
  visualList.innerHTML = "";
  names.forEach((name, index) => {
    const li = document.createElement("li");
    li.textContent = `${index + 1}. ${name}`;
    // Əgər availableIndices-də yoxdursa, deməli seçilib
    if (!availableIndices.includes(index)) {
      li.classList.add("done");
    }
    visualList.appendChild(li);
  });
}

// Çarxı çək
function drawWheel() {
  if (names.length === 0) return;
  const arcSize = (2 * Math.PI) / names.length;

 
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Mərkəzi tapmaq ucun
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  const radius = canvas.width / 2 - 10;

  names.forEach((name, i) => {
    const angle = i * arcSize;

    ctx.beginPath();
    // Dilim rəngi
    if (!availableIndices.includes(i)) {
      ctx.fillStyle = "#334155"; // Seçilenler boz olur
    } else {
      ctx.fillStyle = colors[i % colors.length];
    }

    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, angle, angle + arcSize);
    ctx.fill();
    ctx.stroke();

    // Mətni yaz
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle + arcSize / 2);
    ctx.textAlign = "right";
    ctx.fillStyle = "#fff";
    ctx.font = "bold 18px Montserrat";
    ctx.shadowColor = "rgba(0,0,0,0.5)";
    ctx.shadowBlur = 4;

    // Əgər seçilibsə boşluq kimi göstər
    let displayText = name;
    if (!availableIndices.includes(i)) displayText = "️️️️️️";

    ctx.fillText(displayText, radius - 20, 5);
    ctx.restore();
  });
}

// SPIN funksiyası
spinBtn.addEventListener("click", () => {

  // 1. Spam klik yoxlanışı
  if (isSpinning) return;
  if (availableIndices.length === 0) {
    alert(
      "Bütün FULL STACK5 qrupundakı tələbələr seçilib! Yenidən başlamaq üçün 'Sıfırla' düyməsinə basın."
    );
    alert("Siyahı sıfırlanır 'SƏBRLİ OL'.");
    loadNames();
    return;
  }

  isSpinning = true;
  spinBtn.disabled = true; // Düyməni söndürür
  spinBtn.innerHTML = `Fırlanır... <i class="fa-solid fa-spinner fa-spin"></i>`;
  winnerNameDisplay.textContent = "...";
  winnerNameDisplay.style.color = "#fff";

  // 2. Qalibi ƏVVƏLCƏDƏN seçirik (availableIndices-dən)
  const randomPos = Math.floor(Math.random() * availableIndices.length);
  const winnerIndex = availableIndices[randomPos];

  // 3. hesablama: Qalib indeksin "Yuxarı" (270 dərəcə)
  const arcSizeDeg = 360 / names.length;
  // Qalibin mərkəz bucağı (indiki halda)
  const winnerCenterAngle = winnerIndex * arcSizeDeg + arcSizeDeg / 2;

  // Biz istəyirik ki, winnerCenterAngle fırlanandan sonra 270-ə (yuxarı) bərabər olsun.
  // Canvas 0 dərəcəsi sağdadır (3 saatı). Yuxarı 270 dərəcədir.
  // Düstur: MövcudRotasiya + (270 - HazırkiBucaq) + (TamDövrələr) "silmə"

  // Bir az cetin riyaziyyat:
  // Hədəf bucağı tapırıq. 360-a bölünen qalıq bizə mövqeyi verir.
  // Bizə lazımdır: (Current + X) % 360 = (270 - winnerCenterAngle) x hesablayım

  let targetRotation = 270 - winnerCenterAngle;

  // Mənfi bucaqdan qaçmaq üçün
  while (targetRotation < 0) targetRotation += 360;

  // indiki bucaq hədəfə qədər məsafə
  const currentMod = currentRotation % 360;
  let distance = targetRotation - currentMod;
  if (distance < 0) distance += 360;

  // minumum 5 dövr (1800 dərəcə) əlavə eledim, sürətli fırlansın
  const totalSpin = 1800 + distance;

  currentRotation += totalSpin;

  // 4. Animasiya başlayır
  canvas.style.transition = "transform 5s cubic-bezier(0.25, 1, 0.5, 1)"; // Yumşaq dayanma
  canvas.style.transform = `rotate(${currentRotation}deg)`;

  // 5. Animasiya bitdikdən sonra nə olcaq (5 san sonra)
  setTimeout(() => {
    isSpinning = false;
    spinBtn.disabled = false;
    spinBtn.innerHTML = `Çarxı Çevir <i class="fa-solid fa-rotate"></i>`;

    // Qalibi elan edirik
    winnerNameDisplay.textContent = names[winnerIndex];
    winnerNameDisplay.style.color = "#4ade80"; 

    // Qalibi siyahıdan silirik
    availableIndices = availableIndices.filter((idx) => idx !== winnerIndex);

    // Siyahını və Çarxı yenilə (Xətt çəkmək üçün)
    updateVisualList();

    // Çarxı yenidən çək ki, rəngi bozarsın (amma fırlanma bucağı qalsın deyə transformu saxlayırıq)
    // DİQQƏT: Canvas fırlandığı üçün içindəkiləri çəkəndə tərs görünə bilər.
    // Ona görə canvası yenidən çəkmirik, sadəcə siyahını yeniləyirik.
    // Növbəti fırlanma başlayanda rənglər yenilənəcək.
    // VƏ YA dərhal rəngləri dəyişmək istəyiriksə, canvas-ın içinin statik qalması daha yaxşıdır.
    // *Qeyd:* Bu kodda canvas CSS ilə fırlanır. Ona görə `drawWheel` etsək içindəkilər dəyişəcək amma fırlanma qalacaq.
    // Qalibi daha aydın göstərmək üçün pardadan partladaq:
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
    });

    // soraki spin üçün çarxı yenilə (boz rəng)
    drawWheel();
  }, 5000); // CSS transition vaxtu ilə eyni
});

resetBtn.addEventListener("click", () => {
  if (confirm("Siyahını sıfırlamağa əminsən? Sonra demədi demə :)")) {
    loadNames();
    currentRotation = 0;
    canvas.style.transition = "none";
    canvas.style.transform = `rotate(0deg)`;
    winnerNameDisplay.textContent = "...";
  }
});

namesInput.addEventListener("input", loadNames);

// Start (baslayırıq-letisgo)
init();