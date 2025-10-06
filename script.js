window.addEventListener('load', () => {
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');

    const player = {
        x:100,
        y:200,
        width:60,
        height:60,
        dy:0,
        speed:4,
        img: new Image()
    };
    player.img.src = 'cat.png';

    const rainbowTrail = [];
    const obstacles = [];
    const cookies = [];
    const stars = [];
    let frame = 0;
    let score = 0;
    let gameOver = false;

    // Fundo estrelas
    for(let i=0;i<100;i++){
        stars.push({x:Math.random()*canvas.width, y:Math.random()*canvas.height, size: Math.random()*2 + 1});
    }

    document.addEventListener('keydown', e => {
        if(!gameOver){
            if(e.key==='ArrowUp') player.dy = -player.speed;
            if(e.key==='ArrowDown') player.dy = player.speed;
        }
        if(gameOver && e.key.toLowerCase()==='r'){
            location.reload();
        }
    });
    document.addEventListener('keyup', e => {
        if(e.key==='ArrowUp' || e.key==='ArrowDown') player.dy = 0;
    });

    const obstacleTypes = [
        {emoji:'☁️', size:40, speed:3},
        {emoji:'🌑', size:50, speed:4},
        {emoji:'👾', size:60, speed:5}
    ];
    const foodTypes = ['🍪','🍩','🍕','🍫','🍎'];

    function spawnObstacle(){
        if(frame % 90 === 0){
            const type = obstacleTypes[Math.floor(Math.random()*obstacleTypes.length)];
            obstacles.push({
                x: canvas.width,
                y: Math.random() * (canvas.height - type.size),
                emoji: type.emoji,
                size: type.size,
                speed: type.speed
            });
        }
    }

    function spawnFood(){
        if(frame % 120 === 0){
            const food = foodTypes[Math.floor(Math.random()*foodTypes.length)];
            cookies.push({
                x: canvas.width,
                y: Math.random() * (canvas.height - 30),
                emoji: food,
                size: 30,
                speed: 4
            });
        }
    }

    function collision(a,b){
        return !(a.x + a.width < b.x || a.x > b.x + b.size || a.y + a.height < b.y || a.y > b.y + b.size);
    }

    function update(){
        frame++;

        if(!gameOver){
            player.y += player.dy;
            if(player.y < 0) player.y = 0;
            if(player.y + player.height > canvas.height) player.y = canvas.height - player.height;

            rainbowTrail.push({x: player.x, y: player.y + player.height/2});
            if(rainbowTrail.length > 20) rainbowTrail.shift();

            spawnObstacle();
            spawnFood();

            obstacles.forEach((o,i)=>{
                o.x -= o.speed;
                if(o.x + o.size < 0) obstacles.splice(i,1);
                if(collision(player,o)) gameOver = true;
            });

            cookies.forEach((c,i)=>{
                c.x -= c.speed;
                if(c.x + c.size < 0) cookies.splice(i,1);
                if(collision(player,c)){
                    score++;
                    cookies.splice(i,1);
                    document.getElementById('scoreDisplay').textContent = 'Pontuação: '+score;
                }
            });
        }

        draw();
        requestAnimationFrame(update);
    }

    function draw(){
        ctx.clearRect(0,0,canvas.width,canvas.height);

        // Fundo galáxia
        ctx.fillStyle = 'black';
        ctx.fillRect(0,0,canvas.width,canvas.height);
        ctx.fillStyle = 'white';
        stars.forEach(s=>{
            ctx.fillRect(s.x, s.y, s.size, s.size);
            s.x -= 0.5;
            if(s.x<0) s.x = canvas.width;
        });

        // Rainbow trail
        rainbowTrail.forEach((p,i)=>{
            ctx.fillStyle = `hsl(${i*15}, 100%, 50%)`;
            ctx.fillRect(p.x-10, p.y-5, 30, 10);
        });

        // Player
        ctx.drawImage(player.img, player.x, player.y, player.width, player.height);

        // Obstáculos
        ctx.font = "40px Arial";
        obstacles.forEach(o=>{
            ctx.fillText(o.emoji, o.x, o.y + o.size/2);
        });

        // Comidinhas
        ctx.font = "30px Arial";
        cookies.forEach(c=>{
            ctx.fillText(c.emoji, c.x, c.y + c.size/2);
        });

        // Game Over fofo
        if(gameOver) drawGameOver();
    }

    function drawGameOver(){
        // Fundo levemente escurecido
        ctx.fillStyle = 'rgba(0,0,50,0.5)';
        ctx.fillRect(0,0,canvas.width,canvas.height);

        // Estrelas piscando
        stars.forEach(s=>{
            ctx.fillStyle = `rgba(255,255,255,${Math.random()})`;
            ctx.fillRect(s.x, s.y, s.size, s.size);
        });

        // Rainbow trail continua
        rainbowTrail.forEach((p,i)=>{
            ctx.fillStyle = `hsl(${i*15}, 100%, 50%)`;
            ctx.fillRect(p.x-10, p.y-5, 30, 10);
        });

        // Texto central fofo e neon
        const time = Date.now()/300;
        const r = Math.floor(128 + 128*Math.sin(time));
        const g = Math.floor(128 + 128*Math.sin(time/2));
        const b = Math.floor(255 + 0*Math.sin(time/3));
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.font = "80px Orbitron";
        ctx.textAlign = "center";
        ctx.shadowColor = `rgb(${255-r},${255-g},${255-b})`;
        ctx.shadowBlur = 20;
        ctx.fillText("🌈 GAME OVER 🌈", canvas.width/2, canvas.height/2 - 40);

        ctx.font = "40px Orbitron";
        ctx.shadowBlur = 15;
        ctx.fillStyle = 'cyan';
        ctx.fillText(`Pontuação: ${score}`, canvas.width/2, canvas.height/2 + 20);

        ctx.font = "30px Orbitron";
        ctx.fillStyle = 'magenta';
        ctx.fillText("Pressione R para Reiniciar", canvas.width/2, canvas.height/2 + 70);

        // Pequenas estrelas fofas ao redor
        for(let i=0;i<10;i++){
            const x = canvas.width/2 + Math.random()*300 - 150;
            const y = canvas.height/2 + Math.random()*150 - 75;
            const colors = ['#FF69B4','#00FFFF','#FFFF00','#FF4500','#7CFC00'];
            ctx.fillStyle = colors[Math.floor(Math.random()*colors.length)];
            ctx.font = `${10+Math.random()*25}px Arial`;
            ctx.fillText('⭐', x, y);
        }
    }

    player.img.onload = () => update();
});
