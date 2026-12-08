export function startNetwork(canvas) {
    const controller = new AbortController();
    const { signal } = controller;
    const ctx = canvas.getContext('2d');

    let width, height;
    let nodes = [];
    let mouse = { x: null, y: null };

    const config = {
        nodeCount: 80,
        nodeSize: 2,
        connectionDistance: 150,
        nodeSpeed: 0.3,
        nodeColor: 'rgba(59, 130, 246, 0.6)',
        lineColor: 'rgba(59, 130, 246, 0.15)',
        mouseRadius: 200
    };

    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    }

    function createNodes() {
        nodes = [];
        for (let i = 0; i < config.nodeCount; i++) {
            nodes.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * config.nodeSpeed,
                vy: (Math.random() - 0.5) * config.nodeSpeed,
                size: Math.random() * config.nodeSize + 1
            });
        }
    }

    function drawNode(node) {
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.size, 0, Math.PI * 2);
        ctx.fillStyle = config.nodeColor;
        ctx.fill();
    }

    function drawLine(node1, node2, distance) {
        const opacity = 1 - (distance / config.connectionDistance);
        ctx.beginPath();
        ctx.moveTo(node1.x, node1.y);
        ctx.lineTo(node2.x, node2.y);
        ctx.strokeStyle = `rgba(59, 130, 246, ${opacity * 0.15})`;
        ctx.lineWidth = 1;
        ctx.stroke();
    }

    function update() {
        nodes.forEach(node => {
            node.x += node.vx;
            node.y += node.vy;

            if (node.x < 0 || node.x > width) node.vx *= -1;
            if (node.y < 0 || node.y > height) node.vy *= -1;

            // 鼠标交互
            if (mouse.x && mouse.y) {
                const dx = mouse.x - node.x;
                const dy = mouse.y - node.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < config.mouseRadius) {
                    const force = (config.mouseRadius - dist) / config.mouseRadius;
                    node.vx -= dx * force * 0.01;
                    node.vy -= dy * force * 0.01;
                }
            }
        });
    }

    function draw() {
        ctx.clearRect(0, 0, width, height);

        // 绘制连接线
        for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
                const dx = nodes[i].x - nodes[j].x;
                const dy = nodes[i].y - nodes[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < config.connectionDistance) {
                    drawLine(nodes[i], nodes[j], distance);
                }
            }
        }

        // 绘制节点
        nodes.forEach(drawNode);
    }

    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frameId = null;

    function animate() {
        update();
        draw();
        frameId = requestAnimationFrame(animate);
    }

    function syncAnimation() {
        if (motionPreference.matches || document.hidden || !ctx) {
            if (frameId !== null) cancelAnimationFrame(frameId);
            frameId = null;
            return;
        }
        if (frameId === null) {
            resize();
            createNodes();
            frameId = requestAnimationFrame(animate);
        }
    }

    motionPreference.addEventListener('change', syncAnimation, { signal });
    document.addEventListener('visibilitychange', syncAnimation, { signal });
    syncAnimation();
    window.addEventListener('resize', () => {
        if (frameId === null) return;
        resize();
        createNodes();
    }, { signal });

    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    }, { signal });

    window.addEventListener('mouseout', () => {
        mouse.x = null;
        mouse.y = null;
    }, { signal });

    return () => {
        controller.abort();
        if (frameId !== null) cancelAnimationFrame(frameId);
    };
}
