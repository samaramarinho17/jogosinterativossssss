const bgCanvas = document.getElementById('bgCanvas');
const bgCtx = bgCanvas.getContext('2d');
bgCanvas.width = window.innerWidth;
bgCanvas.height = window.innerHeight;

const stars = [];
for(let i=0;i<150;i++){
    stars.push({x:Math.random()*bgCanvas.width, y:Math.random()*bgCanvas.height, size:Math.random()*2, speed:Math.random()*1.5});
}

function animateBG(){
    bgCtx.clearRect(0,0,bgCanvas.width,bgCanvas.height);
    stars.forEach(s=>{
        s.y += s.speed;
        if(s.y > bgCanvas.height) s.y = 0;
        bgCtx.fillStyle = '#0ff';
        bgCtx.fillRect(s.x, s.y, s.size, s.size);
    });
    requestAnimationFrame(animateBG);
}
animateBG();
