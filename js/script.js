/* ======= START script.js ======= */
$(function () {

    // ====== ELEMENTS ======
    const container = $("#container");
    const bird = $("#bird");
    const pole1 = $("#pole_1");
    const pole2 = $("#pole_2");
    const scoreBox = $("#score");
    const levelBox = $("#level");
    const playBtn = $("#play_btn");
    const restartBtn = $("#restart_btn");

    // ====== SIZE ======
    const containerW = container.width();
    const containerH = container.height();
    const birdH = bird.height();
    const birdW = bird.width();
    const poleW = pole1.width();
    let poleX = containerW; // Start outside right

    // ====== GAME STATE ======
    let gameOver = false;
    let gravity = 5;
    let speed = 5; // pixels per tick
    let tick = 40; // interval ms for level 1
    let level = 1;
    let canScore = true;
    let mainLoop = null;

    // Initialize level display
    updateLevelDisplay();

    // ====== START GAME LOOP ======
    function startGameLoop() {
        stopGameLoop();
        mainLoop = setInterval(gameTick, tick);
    }
    function stopGameLoop() {
        if (mainLoop) clearInterval(mainLoop);
        mainLoop = null;
    }

    // ====== MAIN GAME TICK ======
    function gameTick() {
        if (gameOver) return;

        // ---- Apply gravity ----
        let birdTop = parseInt(bird.css("top")) || 0;
        birdTop += gravity;
        if (birdTop + birdH > containerH) {
            triggerLose();
            return;
        }
        bird.css("top", birdTop + "px");

        // ---- Move poles ----
        poleX -= speed;
        pole1.css("left", poleX + "px");
        pole2.css("left", poleX + "px");

        // ---- Collision ----
        if (checkCollision(bird, pole1) || checkCollision(bird, pole2)) {
            triggerLose();
            return;
        }

        // ---- Score ----
        const birdLeft = parseInt(bird.css("left")) || Math.floor(containerW * 0.15);
        if (canScore && poleX + poleW < birdLeft) {
            let newScore = parseInt(scoreBox.text() || "0") + 1;
            scoreBox.text(newScore);
            canScore = false;

            // ---- Level up ----
            if (newScore === 5) setLevel(2, 30);
            else if (newScore === 20) setLevel(3, 25);
            else if (newScore === 40) setLevel(4, 20);
            else if (newScore === 50) {
                triggerWin();
                return;
            }
        }

        // ---- Reset poles when out of screen ----
        if (poleX + poleW < 0) {
            poleX = containerW;
            const rand = Math.floor(Math.random() * 140);
            pole1.css("height", 150 + rand + "px");
            pole2.css("height", 150 - rand + "px");
            canScore = true;
        }
    }

    // ====== LEVEL ======
    function setLevel(newLevel, newTick) {
        level = newLevel;
        tick = newTick;
        updateLevelDisplay();
        if (!gameOver) startGameLoop();
    }
    function updateLevelDisplay() {
        if (levelBox.length) levelBox.text("Level: " + level);
    }

    // ====== COLLISION ======
    function checkCollision($a, $b) {
        const A = $a[0].getBoundingClientRect();
        const B = $b[0].getBoundingClientRect();
        return !(A.right < B.left || A.left > B.right || A.bottom < B.top || A.top > B.bottom);
    }

    // ====== JUMP (mỗi click bay bằng nhau) ======
    function jump() {
        if (gameOver) return;
        let birdTop = parseInt(bird.css("top")) || 0;
        birdTop -= 50; // bay lên cố định 50px
        if (birdTop < 0) birdTop = 0;
        bird.css("top", birdTop + "px");
    }

    // ====== TRIGGER LOSE / WIN ======
    function triggerLose() {
        gameOver = true;
        stopGameLoop();
        restartBtn.show();
        alert("Bạn đã thua!");
    }
    function triggerWin() {
        gameOver = true;
        stopGameLoop();
        restartBtn.show();
        alert("🎉 Bạn đã thắng! 🎉");
    }

    // ====== INPUTS ======
    container.keydown(jump); // click trong container
    $(document).keydown(e => { if (e.key === "ArrowDown") jump(); });

    // ====== BUTTONS ======
    playBtn.click(() => {
        if (!gameOver) {
            $(playBtn).hide();
            startGameLoop();
        }
    });
    restartBtn.click(() => location.reload());
});
