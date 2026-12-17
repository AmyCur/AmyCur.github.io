let radioPlaying = true;

function Main() {

    const rendering = InitRendering();
    const gl = rendering.gl;

    const s = AudioManager.PlayAudio({
        url: sounds.Spooky,
        loop: true,
        position: new Vector3(2500, 2600, 2500),
        fallOffRange: 150
    });

    AudioManager.PlayAudio({
        url: sounds.Robots,
        loop: true,
        position: new Vector3(2400, 2620, 2100),
        fallOffRange: 300,
    })

    AudioManager.PlayAudio({
        url: sounds.Vent_airflow,
        loop: true,
        position: new Vector3(2700, 2600, 2200),
        fallOffRange: 400
    })

    AudioManager.PlayAudio({
        url: sounds.Water_Boiling_4,
        loop: true,
        position: new Vector3(2800, 2600, 2200),
        fallOffRange: 600
    })

    AudioManager.PlayAudio({
        url: sounds.Creepy_ambience_5,
        position: new Vector3(2900, 2600, 2600),
        loop: true,
        fallOffRange: 600
    })

    AudioManager.PlayAudio({
        url: sounds.Air_conditioner_Ambient,
        position: new Vector3(3100, 2600, 2500),
        loop: true,
        fallOffRange: 700
    })

    Trigger.CreateTrigger({
        position: new Vector3(10, -1, 0),
        grid: true,
        single: true,
        OnTriggerEnter: () => {

            ClearStack(0);
            Global.renderDistance = 1000;
            targetFallOffRange = 350;

            if (radioPlaying) {
                AudioManager.PlayAudio({
                    url: "assets/math_re.wav",
                    loop: true
                })
            }


            CreateTileWithOffset(new Vector3(8, -1, 0), "Tile_04", { tileSize: 2 });

            EnemyManager.CreateEnemy({
                shape: "plane",
                texture: textures.paths.Goblin,
                transform: Transform.default().SetPositionf(3700, 2360 + 50, 2500).SetScalef(30, 20 * 3, 10 * 3),
                targetSize: 0.8,
                targetArray: (v) => objects.mesh.enemies.push(v),
                velocity: {
                    current: Vector3.zero(),
                    min: -30,
                    max: 30
                }
            })
        },
        OnTriggerExit: () => {
            console.log(objects.mesh.enemies);
        }
    })

    const programInfo = rendering.programInfo;



    let then = 0;
    let tick = 0;

    input.AddListeners();
    camera.AddListeners();
    camera.LockMouse(Global.canvas);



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


    const updaters = [player, camera, AudioManager, EnemyManager];

    function CalculateDeltaTime(now) {
        now *= 0.001;
        Global.Time.deltaTime = now - then;
        then = now;
        tick += Time.deltaTime;
    }



    function GlobalUpdate(now) {
        


        //#region Timing
        Global.tick = tick;
        Global.Time.elapsed += Global.Time.deltaTime;
        CalculateDeltaTime(now);
        //#endregion

        //#region Updates
        updaters.forEach((u) => u.Update());

        // Special objects (like the rotating robot cube)
        rendering.tr.forEach((u) => {
            if (u?.Update != undefined) u.Update(u);
        })

        objects.particles.systems.forEach((u) => u.Update());

        const allTrans = objects.trans.GetAll();

        allTrans.forEach((u) => {
            if (u.update != undefined) u.update();
        })
        //#endregion
        if (input.GetKey("Mouse")) player.Attack();
        if (input.GetKey("KeyK")) {
            objects.mesh.enemies.forEach((e) => e.components.enemy.Die())
        }



        Debug.object.PrintAllObjects();

        objects.trans.triggers.forEach((t) => t.Update());


        objects.MoveAllObjects();

        UIManager.UpdateUI();

        EnemyManager.theta++;

        Render(programInfo);






        requestAnimationFrame(GlobalUpdate);
    }

    requestAnimationFrame(GlobalUpdate);
}


Main();