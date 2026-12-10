function Main() {
    const rendering = InitRendering();
    const gl = rendering.gl;

    AudioManager.PlayAudio({
        url: "/assets/creeper music.wav",
        loop: true
    });

    const programInfo = rendering.programInfo;

    // EnemyManager.SpawnEnemy({
    //     spawnPos: new Vector3(200, 60, -600)
    // });

    MedKit.CreateNewMedKit();

    const enemySpawnInterval = 5;

    let then = 0;
    let tick = 0;

    input.AddListeners();
    camera.AddListeners();
    camera.LockMouse(Global.canvas);

    if ('showOpenFilePicker' in self) {
        console.log("I")// The `showOpenFilePicker()` method of the File System Access API is supported.
    }


    // Temporary


    // MeshCreator.CreateMesh({
    //     shape: "model",
    //     properties: {
    //         raycastable: true,
    //         name: "Button",
    //         texture: textures.paths.tung
    //     },
    //     components: {
    //         collider: BoxCollider.default(),
    //     },
    //     transform: Transform.default().SetPositionf(0,0,0).SetScalef(80, 50, 80),
    //     velocity: {
    //         current: Vector3.zero(),
    //     },

    //     targetArray: (v) => objects.mesh.other.push(v),
    // })


    function CalculateDeltaTime(now) {
        now *= 0.001;
        Global.Time.deltaTime = now - then;
        then = now;
        tick += Time.deltaTime;
    }


    function GlobalUpdate(now) {

        Global.tick = tick;
        Global.Time.elapsed += Global.Time.deltaTime;
        //#region Timing

        CalculateDeltaTime(now);
        //#endregion

        EController.HandleAI();

        if (input.GetKey("Mouse")) player.Attack();
        if (input.GetKey("KeyK")) {
            for (let enem of objects.mesh.enemies) {
                enem.components.enemy.Die();
            }
        }


        Debug.object.PrintAllObjects();

        player.Update();
        objects.MoveAllObjects();

        UIManager.UpdateUI();

        EController.theta++;

        Render(programInfo);


        requestAnimationFrame(GlobalUpdate);
    }

    requestAnimationFrame(GlobalUpdate);
}


Main();