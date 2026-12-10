
 const UIManager = {
    devMode: true,
    text: {
        player: {
            position: document.getElementById("player-pos"),
            health: document.getElementById("Health"),
            stamina: document.getElementById("Stamina"),
            tile: document.getElementById("Tile"),
        },
        camera: {
            rotation: document.getElementById("player-rot"),
        },
        dev: document.getElementById("dev")
    },

    
    GetCurrentTile(){
        const cx = Math.round(player.transform.position.x/tileSize.x);
        const cy = Math.round(player.transform.position.y/tileSize.y);
        const cz = Math.round(player.transform.position.z/tileSize.z);

        return `X: ${cx-world.center}, Y: ${cy-world.center}, Z: ${cz-world.center}`;
    },

    UpdateUI(){
        this.text.camera.rotation.innerHTML = camera.transform.rotation.Print(MathUtil.Rad2Deg);
        this.text.player.position.innerHTML = player.transform.position.Print();
        this.text.player.health.innerHTML = Math.trunc(player.health);
        this.text.player.stamina.innerHTML = Math.trunc(player.stamina);
        this.text.player.tile.innerHTML = this.GetCurrentTile();

        if(!this.devMode) this.text.dev.innerHTML="";
    }
}