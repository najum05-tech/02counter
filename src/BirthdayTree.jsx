import React, { useState, useEffect, useRef } from 'react';

const BirthdayHeartTree = () => {
  const canvasRef = useRef(null);
  const [heartClicked, setHeartClicked] = useState(false);
  const [heartPosition, setHeartPosition] = useState({ x: 50, y: 50 });
  const [showHeart, setShowHeart] = useState(true);
  const [showHint, setShowHint] = useState(true);
  const [treeGrowing, setTreeGrowing] = useState(false);
  const [showQuote, setShowQuote] = useState(false);
  const [quoteText, setQuoteText] = useState('');
  
  const animationRef = useRef({
    trunkHeight: 0,
    leaves: [],
    impactY: 0,
    treeX: 0,
    treeOffsetX: 0
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Create stars
    const stars = [];
    for (let i = 0; i < 200; i++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        radius: Math.random() * 1.5,
        opacity: Math.random(),
        twinkleSpeed: Math.random() * 0.02 + 0.01
      });
    }

    const drawHeart = (x, y, scale, color) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-3, -3, -6, 2, 0, 6);
      ctx.bezierCurveTo(6, 2, 3, -3, 0, 0);
      ctx.fill();
      ctx.restore();
    };

    const drawTree = () => {
      if (!treeGrowing) return;

      const isMobile = window.innerWidth <= 414;
      const targetHeight = isMobile ? 250 : 350; // Shorter trunk on mobile
      
      animationRef.current.trunkHeight = Math.min(
        animationRef.current.trunkHeight + 3,
        targetHeight
      );

      const baseX = animationRef.current.treeX + animationRef.current.treeOffsetX;
      const baseY = animationRef.current.impactY;

      ctx.save();
      
      const gradient = ctx.createLinearGradient(baseX - 40, baseY, baseX + 40, baseY);
      gradient.addColorStop(0, '#e89ec2');
      gradient.addColorStop(0.5, '#ffb3d9');
      gradient.addColorStop(1, '#e89ec2');

      ctx.beginPath();
      
      const leftPoints = [];
      const rightPoints = [];
      
      for (let i = 0; i <= animationRef.current.trunkHeight; i++) {
        const taper = 1 - (i / targetHeight) * 0.65;
        const baseWidth = (isMobile ? 45 : 60) * taper; // Thinner trunk on mobile
        
        leftPoints.push({
          x: baseX - baseWidth / 2,
          y: baseY - i
        });
        rightPoints.push({
          x: baseX + baseWidth / 2,
          y: baseY - i
        });
      }

      ctx.moveTo(leftPoints[0].x, leftPoints[0].y);
      for (let i = 1; i < leftPoints.length; i++) {
        ctx.lineTo(leftPoints[i].x, leftPoints[i].y);
      }
      
      if (rightPoints.length > 0) {
        ctx.lineTo(rightPoints[rightPoints.length - 1].x, rightPoints[rightPoints.length - 1].y);
      }
      
      for (let i = rightPoints.length - 1; i >= 0; i--) {
        ctx.lineTo(rightPoints[i].x, rightPoints[i].y);
      }
      
      ctx.closePath();
      ctx.fillStyle = gradient;
      ctx.fill();

      ctx.restore();

      if (animationRef.current.trunkHeight >= targetHeight && animationRef.current.leaves.length === 0) {
        createLeaves();
      }
    };

    const createLeaves = () => {
      const baseX = animationRef.current.treeX + animationRef.current.treeOffsetX;
      const baseY = animationRef.current.impactY;
      
      const colors = [
        '#ff1744', '#ff4081', '#e91e63', '#c2185b',
        '#ff6090', '#ff80ab', '#ff4d94', '#ff3385',
        '#ffb3d9', '#ffc0e0', '#ffa6cc', '#ff99cc',
        '#ff6b35', '#ff8c42', '#ffa64d', '#ffb366',
        '#ffd700', '#ffed4e', '#fff176', '#ffeb99',
        '#ff5252', '#ff7597', '#ff94b8', '#ffadd2',
        '#d81b60', '#f06292', '#f48fb1', '#f8bbd0',
      ];

      // Adjust tree size based on screen width
      const isMobile = window.innerWidth <= 414;
      const heartScale = isMobile ? 8 : 12; // Smaller on mobile
      const heartCenterY = baseY - (isMobile ? 300 : 500); // Lower on mobile
      
      for (let angle = 0; angle < Math.PI * 2; angle += 0.08) {
        const t = angle;
        const x = 16 * Math.pow(Math.sin(t), 3);
        const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        
        const layerCount = isMobile ? 3 : 5; // Fewer layers on mobile
        for (let layer = 0; layer < layerCount; layer++) {
          const jitter = (Math.random() - 0.5) * (isMobile ? 15 : 25);
          const jitterY = (Math.random() - 0.5) * (isMobile ? 15 : 25);
          
          animationRef.current.leaves.push({
            x: baseX + x * heartScale + jitter,
            y: heartCenterY + y * heartScale + jitterY,
            targetX: baseX + x * heartScale + jitter,
            targetY: heartCenterY + y * heartScale + jitterY,
            a: 0,
            size: (isMobile ? 2.5 : 3.5) + Math.random() * 2,
            color: colors[Math.floor(Math.random() * colors.length)],
            delay: Math.random() * 60
          });
        }
      }

      const extraLeaves = isMobile ? 150 : 300;
      for (let i = 0; i < extraLeaves; i++) {
        let x, y;
        do {
          x = (Math.random() * 2 - 1) * (isMobile ? 120 : 200);
          y = (Math.random() * 2 - 1) * (isMobile ? 120 : 200);
        } while (!insideHeart(x, y));

        animationRef.current.leaves.push({
          x: baseX + x,
          y: heartCenterY + y,
          targetX: baseX + x,
          targetY: heartCenterY + y,
          a: 0,
          size: (isMobile ? 2 : 3) + Math.random() * 2.5,
          color: colors[Math.floor(Math.random() * colors.length)],
          delay: Math.random() * 60
        });
      }

      setTimeout(() => {
        const targetOffset = canvas.width * 0.12;
        const moveTree = () => {
          if (animationRef.current.treeOffsetX < targetOffset) {
            animationRef.current.treeOffsetX += 2;
            requestAnimationFrame(moveTree);
          } else {
            setTimeout(() => {
              setShowQuote(true);
            }, 1000);
          }
        };
        moveTree();
      }, 500);
    };

    const insideHeart = (x, y) => {
      x /= 160;
      y /= 160;
      return Math.pow(x * x + y * y - 1, 3) - x * x * y * y * y <= 0;
    };

    const drawLeaves = () => {
      animationRef.current.leaves.forEach(l => {
        if (l.delay > 0) {
          l.delay--;
          return;
        }

        l.a = Math.min(1, l.a + 0.02);
        const displayX = l.targetX + animationRef.current.treeOffsetX;

        ctx.globalAlpha = l.a;
        drawHeart(displayX, l.y, l.size, l.color);
        ctx.globalAlpha = 1;
      });
    };

    const animate = () => {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      stars.forEach(star => {
        star.opacity += star.twinkleSpeed;
        if (star.opacity > 1 || star.opacity < 0) {
          star.twinkleSpeed *= -1;
        }
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.abs(star.opacity)})`;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fill();
      });

      drawTree();
      drawLeaves();
      requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [treeGrowing]);

  useEffect(() => {
    if (showQuote) {
      const text = "May your life bloom with love, warmth, and endless beautiful moments.\nYou deserve all the happiness in the world! \nMay Allah fill your life with peace, health, and endless happiness. Ameen.💖✨"
      let index = 0;
      setQuoteText('');
      
      const interval = setInterval(() => {
        if (index < text.length) {
          setQuoteText(prev => prev + text[index]);
          index++;
        } else {
          clearInterval(interval);
        }
      }, 100);

      return () => clearInterval(interval);
    }
  }, [showQuote]);

  const handleHeartClick = () => {
    if (heartClicked) return;
    setHeartClicked(true);
    setShowHint(false);

    let progress = 0;
    const startY = 50;
    const duration = 4000;
    const startTime = Date.now();

    const moveHeart = () => {
      const elapsed = Date.now() - startTime;
      progress = Math.min(elapsed / duration, 1);
      
      const eased = progress < 0.5 
        ? 2 * progress * progress 
        : 1 - Math.pow(-2 * progress + 2, 2) / 2;
      
      const newY = startY + (92 - startY) * eased;
      const oscillation = Math.sin(progress * Math.PI * 2) * 1.5;
      const newX = 50 + oscillation;
      
      setHeartPosition({ x: newX, y: newY });

      if (progress < 1) {
        requestAnimationFrame(moveHeart);
      } else {
        setTimeout(() => {
          setShowHeart(false);
          const canvas = canvasRef.current;
          animationRef.current.impactY = canvas.height;
          animationRef.current.treeX = canvas.width * 0.30;
          setTreeGrowing(true);
        }, 200);
      }
    };

    moveHeart();
  };

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#000',
      overflow: 'hidden',
      position: 'relative',
      width: '100%',
      height: '100vh'
    }}>
      <canvas 
        ref={canvasRef} 
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: 0
        }}
      />
      
      {showHeart && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: 10,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none'
        }}>
          <div style={{
            position: 'absolute',
            left: `${heartPosition.x}%`,
            top: `${heartPosition.y}%`,
            transform: 'translate(-50%, -50%)',
            pointerEvents: 'auto'
          }}>
            <div style={{ position: 'relative' }}>
              <div 
                onClick={handleHeartClick}
                style={{
                  width: '60px',
                  height: '60px',
                  background: '#ff1744',
                  transform: 'rotate(-45deg)',
                  position: 'relative',
                  cursor: 'pointer',
                  animation: heartClicked ? 'none' : 'pulse 1.5s infinite',
                  boxShadow: '0 0 30px rgba(255, 23, 68, 0.8)',
                  transition: 'transform 0.3s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'rotate(-45deg) scale(1.1)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'rotate(-45deg) scale(1)'}
              >
                <div style={{
                  content: '""',
                  position: 'absolute',
                  width: '60px',
                  height: '60px',
                  background: '#ff1744',
                  borderRadius: '50%',
                  top: '-30px',
                  left: '0'
                }} />
                <div style={{
                  content: '""',
                  position: 'absolute',
                  width: '60px',
                  height: '60px',
                  background: '#ff1744',
                  borderRadius: '50%',
                  left: '30px',
                  top: '0'
                }} />
              </div>
              {showHint && (
                <div style={{
                  position: 'absolute',
                  bottom: '-64px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  whiteSpace: 'nowrap',
                  color: '#ffc0d9',
                  fontSize: window.innerWidth <= 414 ? '12px' : '14px',
                  fontWeight: '300',
                  animation: 'bounce 2s infinite'
                }}>
                  Click me, birthday girl ✨
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {showQuote && (
        <div style={{
          position: 'fixed',
          right: window.innerWidth <= 414 ? '5%' : '15%',
          bottom: window.innerWidth <= 414 ? '8%' : 'auto',
          top: window.innerWidth <= 414 ? 'auto' : '50%',
          left: window.innerWidth <= 414 ? '50%' : 'auto',
          transform: window.innerWidth <= 414 ? 'translateX(-50%)' : 'translateY(-50%)',
          zIndex: 20,
          maxWidth: window.innerWidth <= 414 ? '85%' : '28rem',
          animation: 'fadeIn 1s ease-in',
          padding: window.innerWidth <= 414 ? '20px' : '0',
          backgroundColor: window.innerWidth <= 414 ? 'rgba(0, 0, 0, 0.3)' : 'transparent',
          borderRadius: window.innerWidth <= 414 ? '15px' : '0',
          backdropFilter: window.innerWidth <= 414 ? 'blur(10px)' : 'none'
        }}>
          <h1 style={{
            fontSize: window.innerWidth <= 414 ? '1.5rem' : '2.25rem',
            fontWeight: 'bold',
            color: '#f9a8d4',
            marginBottom: '12px',
            animation: 'slideIn 1s ease-out',
            textAlign: 'center'
          }}>
            Happy Birthday! 🎉❤️
          </h1>
          <p style={{
            fontSize: window.innerWidth <= 414 ? '0.9rem' : '1.125rem',
            color: '#ffc0d9',
            lineHeight: '1.6',
            textAlign: 'center'
          }}>
            {quoteText}
            <span style={{
              display: 'inline-block',
              width: '2px',
              height: '1.2em',
              backgroundColor: '#ffc0d9',
              marginLeft: '2px',
              animation: 'blink 0.7s infinite',
              verticalAlign: 'middle'
            }}></span>
          </p>
        </div>
      )}

      <style>
        {`
          @keyframes pulse {
            0%, 100% { transform: rotate(-45deg) scale(1); }
            50% { transform: rotate(-45deg) scale(1.15); }
          }
          @keyframes bounce {
            0%, 100% { transform: translateX(-50%) translateY(0); }
            50% { transform: translateX(-50%) translateY(-10px); }
          }
          @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
          }
          @keyframes slideIn {
            from { transform: translateX(50px); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
          }
          @keyframes blink {
            0%, 50% { opacity: 1; }
            51%, 100% { opacity: 0; }
          }
          
          @media (max-width: 414px) {
            canvas {
              width: 100vw !important;
              height: 100vh !important;
            }
          }
        `}
      </style>
    </div>
  );
};

export default BirthdayHeartTree;