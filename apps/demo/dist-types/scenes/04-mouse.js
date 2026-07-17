export function bindMouseScene(player, canvas, status) {
    let targetLook = 0;
    let currentLook = 0;
    canvas.addEventListener('pointermove', (event) => {
        const rect = canvas.getBoundingClientRect();
        const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        targetLook = clamp(nx, -1, 1);
        status.textContent = `mouse: lookX ${targetLook.toFixed(2)}`;
    });
    canvas.addEventListener('pointerleave', () => {
        targetLook = 0;
        status.textContent = 'mouse: idle';
    });
    player.on('frame', () => {
        currentLook += (targetLook - currentLook) * 0.12;
        player.setControlPoints({ lookX: currentLook });
    });
}
function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}
//# sourceMappingURL=04-mouse.js.map