export function bindMouthScene(player, button) {
    const play = () => {
        player.play('mouth');
        window.setTimeout(() => player.play('breath'), 360);
    };
    button.addEventListener('click', play);
    window.addEventListener('keydown', (event) => {
        if (event.code === 'Space')
            play();
    });
}
//# sourceMappingURL=03-mouth.js.map