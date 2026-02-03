// ===== 神经网络背景动画 =====
class NeuralBackground {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    
    this.ctx = this.canvas.getContext('2d');
    this.nodes = [];
    this.connections = [];
    this.mouse = { x: null, y: null };
    this.nodeCount = 80;
    this.connectionDistance = 150;
    
    this.init();
    this.animate();
    this.setupEventListeners();
  }
  
  init() {
    this.resize();
    this.createNodes();
  }
  
  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }
  
  createNodes() {
    this.nodes = [];
    for (let i = 0; i < this.nodeCount; i++) {
      this.nodes.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        radius: Math.random() * 2 + 1,
        opacity: Math.random() * 0.5 + 0.2
      });
    }
  }
  
  setupEventListeners() {
    window.addEventListener('resize', () => {
      this.resize();
      this.createNodes();
    });
    
    window.addEventListener('mousemove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    });
    
    window.addEventListener('mouseout', () => {
      this.mouse.x = null;
      this.mouse.y = null;
    });
  }
  
  drawNode(node) {
    this.ctx.beginPath();
    this.ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
    this.ctx.fillStyle = `rgba(0, 212, 255, ${node.opacity})`;
    this.ctx.fill();
  }
  
  drawConnection(node1, node2, distance) {
    const opacity = 1 - (distance / this.connectionDistance);
    this.ctx.beginPath();
    this.ctx.moveTo(node1.x, node1.y);
    this.ctx.lineTo(node2.x, node2.y);
    
    const gradient = this.ctx.createLinearGradient(node1.x, node1.y, node2.x, node2.y);
    gradient.addColorStop(0, `rgba(0, 212, 255, ${opacity * 0.3})`);
    gradient.addColorStop(1, `rgba(123, 45, 255, ${opacity * 0.3})`);
    
    this.ctx.strokeStyle = gradient;
    this.ctx.lineWidth = 0.5;
    this.ctx.stroke();
  }
  
  updateNode(node) {
    // 边界反弹
    if (node.x < 0 || node.x > this.canvas.width) node.vx *= -1;
    if (node.y < 0 || node.y > this.canvas.height) node.vy *= -1;
    
    // 鼠标吸引力
    if (this.mouse.x !== null && this.mouse.y !== null) {
      const dx = this.mouse.x - node.x;
      const dy = this.mouse.y - node.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance < 200) {
        const force = (200 - distance) / 200;
        node.vx += dx * force * 0.0005;
        node.vy += dy * force * 0.0005;
      }
    }
    
    // 速度限制
    const maxSpeed = 1;
    const speed = Math.sqrt(node.vx * node.vx + node.vy * node.vy);
    if (speed > maxSpeed) {
      node.vx = (node.vx / speed) * maxSpeed;
      node.vy = (node.vy / speed) * maxSpeed;
    }
    
    node.x += node.vx;
    node.y += node.vy;
  }
  
  animate() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    // 更新和绘制节点
    this.nodes.forEach(node => {
      this.updateNode(node);
      this.drawNode(node);
    });
    
    // 绘制连接线
    for (let i = 0; i < this.nodes.length; i++) {
      for (let j = i + 1; j < this.nodes.length; j++) {
        const dx = this.nodes[i].x - this.nodes[j].x;
        const dy = this.nodes[i].y - this.nodes[j].y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < this.connectionDistance) {
          this.drawConnection(this.nodes[i], this.nodes[j], distance);
        }
      }
    }
    
    // 绘制鼠标连接
    if (this.mouse.x !== null && this.mouse.y !== null) {
      this.nodes.forEach(node => {
        const dx = this.mouse.x - node.x;
        const dy = this.mouse.y - node.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < 200) {
          const opacity = 1 - (distance / 200);
          this.ctx.beginPath();
          this.ctx.moveTo(node.x, node.y);
          this.ctx.lineTo(this.mouse.x, this.mouse.y);
          this.ctx.strokeStyle = `rgba(0, 212, 255, ${opacity * 0.5})`;
          this.ctx.lineWidth = 0.5;
          this.ctx.stroke();
        }
      });
    }
    
    requestAnimationFrame(() => this.animate());
  }
}

// ===== 数字滚动动画 =====
class CounterAnimation {
  constructor() {
    this.counters = document.querySelectorAll('.stat-number[data-count]');
    this.animated = new Set();
    this.observeCounters();
  }
  
  observeCounters() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !this.animated.has(entry.target)) {
          this.animateCounter(entry.target);
          this.animated.add(entry.target);
        }
      });
    }, { threshold: 0.5 });
    
    this.counters.forEach(counter => observer.observe(counter));
  }
  
  animateCounter(element) {
    const target = parseInt(element.dataset.count);
    const duration = 2000;
    const startTime = performance.now();
    
    const updateCounter = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing function
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      const current = Math.floor(easeOutQuart * target);
      
      element.textContent = current;
      
      if (progress < 1) {
        requestAnimationFrame(updateCounter);
      } else {
        element.textContent = target;
      }
    };
    
    requestAnimationFrame(updateCounter);
  }
}

// ===== 滚动显示动画 =====
class ScrollAnimations {
  constructor() {
    this.elements = document.querySelectorAll(
      '.feature-card, .solution-card, .testimonial-card, .value-item, .grid-item'
    );
    this.init();
  }
  
  init() {
    // 添加初始样式
    this.elements.forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(30px)';
      el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    });
    
    // 观察元素
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
          }, index * 100);
        }
      });
    }, { threshold: 0.1 });
    
    this.elements.forEach(el => observer.observe(el));
  }
}

// ===== 导航栏滚动效果 =====
class NavbarScroll {
  constructor() {
    this.navbar = document.querySelector('.navbar');
    this.lastScroll = 0;
    this.init();
  }
  
  init() {
    window.addEventListener('scroll', () => {
      const currentScroll = window.pageYOffset;
      
      if (currentScroll > 100) {
        this.navbar.style.background = 'rgba(10, 14, 23, 0.95)';
        this.navbar.style.boxShadow = '0 4px 30px rgba(0, 0, 0, 0.3)';
      } else {
        this.navbar.style.background = 'rgba(10, 14, 23, 0.8)';
        this.navbar.style.boxShadow = 'none';
      }
      
      this.lastScroll = currentScroll;
    });
  }
}

// ===== 平滑滚动 =====
class SmoothScroll {
  constructor() {
    this.init();
  }
  
  init() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', (e) => {
        e.preventDefault();
        const target = document.querySelector(anchor.getAttribute('href'));
        
        if (target) {
          const headerOffset = 80;
          const elementPosition = target.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
          
          window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
          });
        }
      });
    });
  }
}

// ===== 移动端菜单 =====
class MobileMenu {
  constructor() {
    this.btn = document.querySelector('.mobile-menu-btn');
    this.navLinks = document.querySelector('.nav-links');
    this.navActions = document.querySelector('.nav-actions');
    this.isOpen = false;
    
    if (this.btn) {
      this.init();
    }
  }
  
  init() {
    // 创建移动端菜单容器
    this.createMobileMenu();
    
    this.btn.addEventListener('click', () => this.toggle());
  }
  
  createMobileMenu() {
    this.mobileMenu = document.createElement('div');
    this.mobileMenu.className = 'mobile-menu';
    this.mobileMenu.innerHTML = `
      <div class="mobile-menu-content">
        <ul class="mobile-nav-links">
          <li><a href="#features">功能</a></li>
          <li><a href="#solutions">解决方案</a></li>
          <li><a href="#about">关于我们</a></li>
          <li><a href="#contact">联系我们</a></li>
        </ul>
        <div class="mobile-nav-actions">
          <a href="#" class="btn-outline btn-block">登录</a>
          <a href="#" class="btn-primary btn-block">免费试用</a>
        </div>
      </div>
    `;
    
    // 添加样式
    const style = document.createElement('style');
    style.textContent = `
      .mobile-menu {
        position: fixed;
        top: 73px;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(10, 14, 23, 0.98);
        backdrop-filter: blur(20px);
        z-index: 999;
        opacity: 0;
        visibility: hidden;
        transition: all 0.3s ease;
      }
      
      .mobile-menu.active {
        opacity: 1;
        visibility: visible;
      }
      
      .mobile-menu-content {
        padding: 32px 24px;
      }
      
      .mobile-nav-links {
        list-style: none;
        margin-bottom: 32px;
      }
      
      .mobile-nav-links li {
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      }
      
      .mobile-nav-links a {
        display: block;
        padding: 16px 0;
        font-size: 18px;
        font-weight: 500;
        color: #9CA3AF;
        transition: color 0.2s ease;
      }
      
      .mobile-nav-links a:hover {
        color: white;
      }
      
      .mobile-nav-actions {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      
      .mobile-menu-btn.active span:nth-child(1) {
        transform: rotate(45deg) translate(5px, 5px);
      }
      
      .mobile-menu-btn.active span:nth-child(2) {
        opacity: 0;
      }
      
      .mobile-menu-btn.active span:nth-child(3) {
        transform: rotate(-45deg) translate(7px, -6px);
      }
    `;
    
    document.head.appendChild(style);
    document.body.appendChild(this.mobileMenu);
    
    // 点击链接关闭菜单
    this.mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => this.close());
    });
  }
  
  toggle() {
    this.isOpen ? this.close() : this.open();
  }
  
  open() {
    this.isOpen = true;
    this.btn.classList.add('active');
    this.mobileMenu.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
  
  close() {
    this.isOpen = false;
    this.btn.classList.remove('active');
    this.mobileMenu.classList.remove('active');
    document.body.style.overflow = '';
  }
}

// ===== 进度条动画 =====
class ProgressBars {
  constructor() {
    this.bars = document.querySelectorAll('.grid-fill');
    this.animated = false;
    this.init();
  }
  
  init() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !this.animated) {
          this.animated = true;
          this.bars.forEach((bar, index) => {
            bar.style.animation = 'none';
            bar.offsetHeight; // Trigger reflow
            bar.style.animation = `fillBar 1.5s ease-out ${index * 0.2}s forwards`;
          });
        }
      });
    }, { threshold: 0.5 });
    
    const techGrid = document.querySelector('.tech-grid');
    if (techGrid) {
      observer.observe(techGrid);
    }
  }
}

// ===== 初始化 =====
document.addEventListener('DOMContentLoaded', () => {
  new NeuralBackground('neural-bg');
  new CounterAnimation();
  new ScrollAnimations();
  new NavbarScroll();
  new SmoothScroll();
  new MobileMenu();
  new ProgressBars();
  
  // 添加加载动画
  document.body.classList.add('loaded');
});

// 页面加载完成后的淡入效果
window.addEventListener('load', () => {
  const hero = document.querySelector('.hero');
  if (hero) {
    hero.style.opacity = '1';
  }
});
