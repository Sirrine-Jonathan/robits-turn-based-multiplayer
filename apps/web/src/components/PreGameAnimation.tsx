import React, { useRef, useEffect } from 'react';
import p5 from 'p5';

interface PreGameAnimationProps {
  className?: string;
}

export function PreGameAnimation({ className = '' }: PreGameAnimationProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const p5InstanceRef = useRef<p5 | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const sketch = (p: p5) => {
      let particles: Particle[] = [];
      let time = 0;

      class Particle {
        x: number;
        y: number;
        vx: number;
        vy: number;
        size: number;
        color: p5.Color;
        life: number;
        maxLife: number;

        constructor(x: number, y: number) {
          this.x = x;
          this.y = y;
          this.vx = p.random(-2, 2);
          this.vy = p.random(-2, 2);
          this.size = p.random(3, 8);
          this.color = p.color(p.random(100, 255), p.random(100, 255), p.random(200, 255));
          this.life = 0;
          this.maxLife = p.random(60, 120);
        }

        update() {
          this.x += this.vx;
          this.y += this.vy;
          this.life++;
          
          // Add some drift
          this.vx += p.random(-0.1, 0.1);
          this.vy += p.random(-0.1, 0.1);
          
          // Damping
          this.vx *= 0.99;
          this.vy *= 0.99;
        }

        draw() {
          const alpha = p.map(this.life, 0, this.maxLife, 255, 0);
          p.fill(p.red(this.color), p.green(this.color), p.blue(this.color), alpha);
          p.noStroke();
          p.ellipse(this.x, this.y, this.size);
        }

        isDead() {
          return this.life >= this.maxLife;
        }
      }

      p.setup = () => {
        p.createCanvas(400, 400);
        p.colorMode(p.RGB);
      };

      p.draw = () => {
        // Dark background with slight transparency for trail effect
        p.fill(20, 25, 35, 30);
        p.rect(0, 0, p.width, p.height);
        
        time += 0.02;
        
        // Add new particles occasionally
        if (p.frameCount % 8 === 0) {
          particles.push(new Particle(p.width / 2, p.height / 2));
        }
        
        // Update and draw particles
        for (let i = particles.length - 1; i >= 0; i--) {
          particles[i].update();
          particles[i].draw();
          
          if (particles[i].isDead()) {
            particles.splice(i, 1);
          }
        }
        
        // Draw central pulsing circle
        const pulseSize = 20 + Math.sin(time * 3) * 10;
        p.fill(100, 150, 255, 150);
        p.noStroke();
        p.ellipse(p.width / 2, p.height / 2, pulseSize);
        
        // Draw rotating rings
        p.noFill();
        p.strokeWeight(2);
        
        for (let i = 0; i < 3; i++) {
          const radius = 50 + i * 30;
          const alpha = 100 - i * 20;
          p.stroke(150, 200, 255, alpha);
          
          p.push();
          p.translate(p.width / 2, p.height / 2);
          p.rotate(time * (1 + i * 0.5));
          
          // Draw dashed circle
          const segments = 24;
          for (let j = 0; j < segments; j++) {
            if (j % 3 === 0) continue; // Skip some segments for dashed effect
            const angle1 = (j / segments) * p.TWO_PI;
            const angle2 = ((j + 1) / segments) * p.TWO_PI;
            const x1 = Math.cos(angle1) * radius;
            const y1 = Math.sin(angle1) * radius;
            const x2 = Math.cos(angle2) * radius;
            const y2 = Math.sin(angle2) * radius;
            p.line(x1, y1, x2, y2);
          }
          p.pop();
        }
        
        // Draw "Waiting for game to start" text
        p.fill(200, 220, 255, 200);
        p.textAlign(p.CENTER, p.CENTER);
        p.textSize(16);
        p.text("Waiting for game to start...", p.width / 2, p.height - 40);
        
        // Draw smaller pulsing dots around the center
        for (let i = 0; i < 6; i++) {
          const angle = (i / 6) * p.TWO_PI + time * 2;
          const x = p.width / 2 + Math.cos(angle) * 80;
          const y = p.height / 2 + Math.sin(angle) * 80;
          const size = 6 + Math.sin(time * 4 + i) * 3;
          
          p.fill(120 + i * 20, 180, 255, 180);
          p.noStroke();
          p.ellipse(x, y, size);
        }
      };
    };

    p5InstanceRef.current = new p5(sketch, containerRef.current);

    return () => {
      if (p5InstanceRef.current) {
        p5InstanceRef.current.remove();
        p5InstanceRef.current = null;
      }
    };
  }, []);

  return (
    <div className={`pre-game-animation ${className}`}>
      <div ref={containerRef} className="flex justify-center" />
    </div>
  );
}
