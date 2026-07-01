let cancion;
let analizadorFFT;
let boton;
let ondas = [];

function preload() {
    cancion = loadSound("asset/musica1.mp3");
}

function setup() {
    const canvas = createCanvas(400, 300);
    canvas.parent("canvas-container");
    analizadorFFT = new p5.FFT(0.8, 64);
    boton = select("#btnPlay");
    boton.mousePressed(conmutarReproduccion);
}

function draw() {
    background(26, 32, 44);
    let frecuencias = analizadorFFT.analyze();
    noStroke();
    let anchoBarra = width / frecuencias.length;

    for (let i = 0; i < frecuencias.length; i++) {
        let amplitud = frecuencias[i];
        let altoBarra = map(amplitud, 0, 255, 0, height);
        let x = i * anchoBarra;
        let distancia = dist(mouseX, mouseY, x, height);
        if (distancia < 120) {
            altoBarra += map(distancia, 0, 120, 80, 0);
        }
        fill(i * 4, 255 - i * 2, 200);
        rect(x, height - altoBarra, anchoBarra - 2, altoBarra);
    }
    let volumenGeneral = analizadorFFT.getEnergy("bass");
    let diametroInteractividad = map(volumenGeneral, 0, 255, 30, 150);

    // Partículas
    if (volumenGeneral > 180) {
        noStroke();
        fill(255, 180);
        for (let i = 0; i < 10; i++) {
            circle(
                random(width),
                random(height),
                random(3, 8)
            );
        }
    }

    // Círculo del mouse
    fill(245, 158, 11, 200);
    stroke(255);
    strokeWeight(2);
    ellipse(mouseX, mouseY, diametroInteractividad);
    //volumen
    let volumen = map(mouseY, height, 0, 0, 1);
    cancion.setVolume(volumen);
    text(
        "Volumen: " + floor(volumen * 100) + "%",
        15,
        20
    );

    // Texto
    noStroke();
    fill(255);
    textSize(12);
    text("Bajos detectados: " + Math.round(volumenGeneral), 15, height - 15);

    // Ondas
    for (let i = ondas.length - 1; i >= 0; i--) {
        noFill();
        stroke(255, ondas[i].alpha);
        strokeWeight(3);
        ellipse(
            ondas[i].x,
            ondas[i].y,
            ondas[i].radio
        );
        ondas[i].radio += 5;
        ondas[i].alpha -= 4;
        if (ondas[i].alpha <= 0) {
            ondas.splice(i, 1);
        }
    }
}

function mousePressed() {
    ondas.push({
        x: mouseX,
        y: mouseY,
        radio: 20,
        alpha: 255
    });
}

function conmutarReproduccion() {
    if (getAudioContext().state === "suspended") {
        getAudioContext().resume();
    }
    if (cancion.isPlaying()) {
        cancion.pause();
    } else {
        cancion.play();
    }
}