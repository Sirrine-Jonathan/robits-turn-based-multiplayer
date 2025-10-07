import React, { useRef, useEffect } from 'react';

interface PreGameAnimationProps {
  className?: string;
}

export function PreGameAnimation({ className = '' }: PreGameAnimationProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationIdRef = useRef<number>();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = 400;
    canvas.height = 400;

    let particles: Particle[] = [];
    let time = 0;

    class Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      color: string;
      life: number;
      maxLife: number;

      constructor(x: number, y: number) {
        this.x = x;
        this.y = y;
        this.vx = (Math.random() - 0.5) * 4;
        this.vy = (Math.random() - 0.5) * 4;
        this.size = Math.random() * 5 + 3;
        this.color = `rgb(${Math.random() * 155 + 100}, ${Math.random() * 155 + 100}, ${Math.random() * 55 + 200})`;
        this.life = 0;
        this.maxLife = Math.random() * 60 + 60;
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life++;
        
        this.vx += (Math.random() - 0.5) * 0.2;
        this.vy += (Math.random() - 0.5) * 0.2;
        
        this.vx *= 0.99;
        this.vy *= 0.99;
      }

      draw(ctx: CanvasRenderingContext2D) {
        const alpha = 1 - (this.life / this.maxLife);
        ctx.fillStyle = this.color.replace('rgb', 'rgba').replace(')', `, ${alpha})`);
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      }

      isDead() {
        return this.life >= this.maxLife;
      }
    }

    const animate = () => {
      // Dark background matching game screen
      ctx.fillStyle = '#141004';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      time += 0.02;
      
      // Add new particles
      if (Math.random() < 0.125) {
        particles.push(new Particle(canvas.width / 2, canvas.height / 2));
      }
      
      // Update and draw particles
      for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update();
        particles[i].draw(ctx);
        
        if (particles[i].isDead()) {
          particles.splice(i, 1);
        }
      }
      
      // Central pulsing circle
      const pulseSize = 20 + Math.sin(time * 3) * 10;
      ctx.fillStyle = 'rgba(100, 150, 255, 0.6)';
      ctx.beginPath();
      ctx.arc(canvas.width / 2, canvas.height / 2, pulseSize, 0, Math.PI * 2);
      ctx.fill();
      
      // Rotating rings
      for (let i = 0; i < 3; i++) {
        const radius = 50 + i * 30;
        const alpha = (100 - i * 20) / 255;
        ctx.strokeStyle = `rgba(150, 200, 255, ${alpha})`;
        ctx.lineWidth = 2;
        
        ctx.save();
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate(time * (1 + i * 0.5));
        
        // Dashed circle
        const segments = 24;
        for (let j = 0; j < segments; j++) {
          if (j % 3 === 0) continue;
          const angle1 = (j / segments) * Math.PI * 2;
          const angle2 = ((j + 1) / segments) * Math.PI * 2;
          const x1 = Math.cos(angle1) * radius;
          const y1 = Math.sin(angle1) * radius;
          const x2 = Math.cos(angle2) * radius;
          const y2 = Math.sin(angle2) * radius;
          
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
        ctx.restore();
      }
      
      // Text
      ctx.fillStyle = 'rgba(200, 220, 255, 0.8)';
      ctx.font = '16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Waiting for game to start...', canvas.width / 2, canvas.height - 40);
      
      // Pulsing dots
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2 + time * 2;
        const x = canvas.width / 2 + Math.cos(angle) * 80;
        const y = canvas.height / 2 + Math.sin(angle) * 80;
        const size = 6 + Math.sin(time * 4 + i) * 3;
        
        ctx.fillStyle = `rgba(${120 + i * 20}, 180, 255, 0.7)`;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
      }
      
      animationIdRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
    };
  }, []);

  return (
    <div className={`pre-game-animation ${className}`}>
      <div className="flex justify-center">
        <canvas
          ref={canvasRef}
          className="max-w-full h-auto"
          style={{ imageRendering: 'auto' }}
        />
      </div>
    </div>
  );
}
