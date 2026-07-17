export function bindBlinkScene(player, button) {
    button.addEventListener('click', () => {
        player.play('blink');
        window.setTimeout(() => player.play('breath'), 220);
    });
    window.setInterval(() => {
        player.play('blink');
        window.setTimeout(() => player.play('breath'), 220);
    }, 4200);
}
//# sourceMappingURL=02-blink.js.map