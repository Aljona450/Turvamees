let video;
let prevFrame;
let threshold = 50; 
let motionCounter = 0;
let oscillator;
let eventLog = []; // Список для функции №8

function setup() {
    let canvas = createCanvas(640, 480);
    canvas.parent('canvas-holder');
    
    video = createCapture(VIDEO);
    video.size(640, 480);
    video.hide();
    
    prevFrame = createImage(640, 480);
    oscillator = new p5.Oscillator('sawtooth');
}

function draw() {
    // ФУНКЦИЯ №6: Эффект ночного видения (зеленый фильтр)
    tint(0, 255, 0, 150); 
    image(video, 0, 0);
    noTint();

    video.loadPixels();
    prevFrame.loadPixels();

    let motion = 0;
    let avgX = 0; // Для поиска центра движения (Функция №9)
    let avgY = 0;

    if (video.pixels.length > 0) {
        for (let i = 0; i < video.pixels.length; i += 4) {
            let rDiff = abs(video.pixels[i] - prevFrame.pixels[i]);
            let gDiff = abs(video.pixels[i+1] - prevFrame.pixels[i+1]);
            let bDiff = abs(video.pixels[i+2] - prevFrame.pixels[i+2]);

            if (rDiff + gDiff + bDiff > threshold) {
                motion++;
                let x = (i / 4) % width;
                let y = floor((i / 4) / width);
                avgX += x;
                avgY += y;
            }
        }
    }

    // ФУНКЦИЯ №7: Бегущая линия сканера
    stroke(0, 255, 0, 100);
    strokeWeight(2);
    let scanY = (frameCount * 5) % height;
    line(0, scanY, width, scanY);

    // ПРОВЕРКА ТРЕВОГИ
    if (motion > 20000) { 
        triggerAlarm();
        // ФУНКЦИЯ №9: Рисуем "метку" на месте движения
        fill(255, 0, 0, 150);
        ellipse(avgX / motion, avgY / motion, 50, 50);
    } else {
        stopAlarm();
    }

    // ФУНКЦИЯ №10: Индикатор опасности (шкала снизу)
    fill(50);
    rect(10, height - 40, 200, 20);
    let barWidth = map(motion, 0, 50000, 0, 200);
    fill(0, 255, 0);
    rect(10, height - 40, constrain(barWidth, 0, 200), 20);

    // ФУНКЦИЯ №8: Вывод лога событий
    displayLog();

    prevFrame.copy(video, 0, 0, 640, 480, 0, 0, 640, 480);
}

function triggerAlarm() {
    document.body.style.backgroundColor = "red";
    noFill();
    stroke(255, 255, 0);
    strokeWeight(15);
    rect(0, 0, width, height);
    
    fill(255, 255, 0);
    noStroke();
    textAlign(CENTER);
    textSize(40);
    text("ОБЪЕКТ ОБНАРУЖЕН!", width/2, 50);

    if (!oscillator.started) {
        oscillator.start();
        motionCounter++;
        // Добавляем запись в лог при новом движении
        let time = hour() + ":" + minute() + ":" + second();
        eventLog.push("Нарушение в " + time);
        if (eventLog.length > 5) eventLog.shift(); // Храним только 5 последних
    }
    oscillator.freq(random(300, 600));
}

function stopAlarm() {
    document.body.style.backgroundColor = "#222";
    if (oscillator) oscillator.stop();
}

function displayLog() {
    fill(255);
    textSize(14);
    textAlign(LEFT);
    for (let i = 0; i < eventLog.length; i++) {
        text("⚠️ " + eventLog[i], 10, 80 + (i * 20));
    }
}