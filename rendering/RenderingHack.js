const worldSize = 50;

let platformMoved = false;

const tileSize = new Vector3(100, 100, 100)

const world = {
    tiles: Array.from({ length: worldSize }, () =>
        Array.from({ length: worldSize }, () => Array.from({ length: worldSize }, () => null))
    ),

    center: Math.floor(worldSize / 2)
}

function DeterminePosition(c) {
    return new Vector3(c.x * tileSize.x, c.y * tileSize.y, c.z * tileSize.z)
}

function CreateTileWithOffset(coords, texture, other) {
    return CreateTileAt(new Vector3(coords.x + world.center, coords.y + world.center, coords.z + world.center), texture, other)
}

function DeleteTile(coords) {
    const tile = world.tiles[coords.x][coords.y][coords.z];

    objects.RemoveItemFromArray(tile, objects.mesh.static);
}

function DeleteTileWithOffset(coords) {
    DeleteTile(new Vector3(coords.x + world.center, coords.y + world.center, coords.z + world.center));
}

const stack = [[], []];
let region = 0;

function ClearStack(r) {
    for (const mesh of stack[r]) {
        objects.RemoveItemFromArray(mesh, objects.mesh.static);
    }
}

function CreateTileAt(coords, texture, other) {
    // try {

    const tile = world.tiles[coords.x][coords.y][coords.z] = MeshCreator.CreateMesh({
        shape: "cube",
        properties: {
            raycastable: true,
            name: "StandardObject",
            texture: textures.paths[texture],
            targetSize: other?.tileSize,
        },
        components: {
            collider: BoxCollider.default(),
        },
        transform: Transform.default().SetPosition(DeterminePosition(coords)).SetScale(tileSize),
        velocity: {
            current: Vector3.zero(),
        },
        targetArray: (v) => objects.mesh.static.push(v),
    })

    stack[region].push(tile);
    return tile;

    // MeshCreator.CreateStandardMesh({
    //     texture: textures.paths[texture == undefined ? "tung" : texture],
    //     transform: Transform.default().SetPosition(DeterminePosition(coords)).SetScale(tileSize),
    //     tileSize: other?.tileSize
    // })
    // }
    // catch {
    //     console.error(`Impossible to create tile at ${x}, ${y}, ${z}`)
    //     return null;
    // }
}




function GenerateStaticMeshs() {

    const f1 = "Tile_04";
    const f2 = "Grid_001_3_Base_001";
    const f3 = "Metal_Panel_Section_004";
    const f4 = "aq_texture113"

    const w1 = "Metal_Panel_Section_001";
    const w2 = "aq_texture38";
    const w3 = "aq_texture81";

    const c1 = "Thin_Vent_008_Base_001"
    const c2 = "Metal_05";
    const c3 = "Metal_Panel_Section_004";
    const c4 = "Brick_21"
    const c5 = "aq_texture75";

    const radio = "radio"

    region = 0;

    // Create staring hall

    for (let x = -1; x < 1; x++) {
        CreateTileWithOffset(new Vector3(x, 1, -5), w1, { tileSize: 2 });
        CreateTileWithOffset(new Vector3(x, 1, 1), w1, { tileSize: 2 });
    }

    for (let z = 0; z < 5; z++) {
        // floor, { tileSize: 2 }s
        for (let x = -1; x < 1; x++) {
            CreateTileWithOffset(new Vector3(x, 0, -z), f3, { tileSize: 2 });
            CreateTileWithOffset(new Vector3(x, 2, -z), c3, { tileSize: 2 });

        }

        // wall, {tileSize: 2}s
        CreateTileWithOffset(new Vector3(-2, 1, -z), w1, { tileSize: 2 })
        CreateTileWithOffset(new Vector3(1, 1, -z), w1, { tileSize: 2 })
    }

    {
        const tile = world.tiles[0 + world.center][1 + world.center][-2 + world.center] = MeshCreator.CreateMesh({
            shape: "cube",
            properties: {
                raycastable: true,
                name: "StandardObject",
                texture: textures.paths[w3],
                targetSize: 2,
            },
            components: {
                collider: BoxCollider.default(),
            },
            transform: Transform.default()
                .SetPosition(
                    DeterminePosition(new Vector3(0 + world.center, 1 + world.center, -2 + world.center)),
                )
                .SetScale(new Vector3(tileSize.x, tileSize.y, tileSize.z / 4)),
            velocity: {
                current: Vector3.zero(),
            },
            targetArray: (v) => objects.mesh.other.push(v),
            Update: (t) => {
                t.transform.rotation = camera.right;
            },
        })



    }

    const tr = [];

    CreateTileWithOffset(new Vector3(0, 1, -4), w1, { tileSize: 2 });

    const turret = world.tiles[-1 + world.center][1 + world.center][-4 + world.center] = MeshCreator.CreateMesh({
        shape: "cube",
        properties: {
            raycastable: true,
            name: "StandardObject",
            texture: textures.paths[c1],
            targetSize: 1,
        },
        components: {
            collider: BoxCollider.default(),
        },
        transform: Transform.default()
            .SetPosition(
                VectorUtil.Subtract(
                    DeterminePosition(new Vector3(-1 + world.center, 1 + world.center, -4 + world.center)),
                    new Vector3(0, tileSize.y * 0.4, 0)

                ))
            .SetScale(VectorUtil.Multiply(tileSize, 0.3)),
        velocity: {
            current: Vector3.zero(),
        },
        targetArray: (v) => objects.mesh.other.push(v),
        Update: (t) => {
            const cp = VectorUtil.GetCrossProduct(t.transform.position, player.transform.position);
            const speed = 5;


            t.transform.rotation = new Vector3(
                t.transform.rotation.x,
                t.transform.rotation.y + (Global.Time.deltaTime * speed *( cp.z > 0 ? -1 : 1)),
                t.transform.rotation.z
            )

        },
    })



    tr.push(turret);

    const table = world.tiles[0 + world.center][1 + world.center][0 + world.center] = MeshCreator.CreateMesh({
        shape: "cube",
        properties: {
            raycastable: true,
            name: "StandardObject",
            texture: textures.paths[f4],
            targetSize: 1.73,
        },
        components: {
            collider: BoxCollider.default(),
        },
        transform: Transform.default()
            .SetPosition(
                VectorUtil.Subtract(
                    DeterminePosition(new Vector3(0 + world.center, 1 + world.center, 0 + world.center)),
                    new Vector3(0, tileSize.y * 0.4, -tileSize.z / 2)

                ))
            .SetScale(VectorUtil.Multiply(tileSize, 0.3)),
        velocity: {
            current: Vector3.zero(),
        },
        targetArray: (v) => objects.mesh.static.push(v),
    })

    // Radio
    world.tiles[0 + world.center][2 + world.center][0 + world.center] = MeshCreator.CreateMesh({
        shape: "cube",
        properties: {
            raycastable: true,
            name: "StandardObject",
            texture: textures.paths[radio],
            targetSize: 2.74,
            destructable: {
                can: true,
                sound: sounds.spark,
                On: () => {
                    radioPlaying=false;
                    AudioManager.StopAudio("creeper music")
                }
            },
        },
        components: {
            collider: BoxCollider.default(),
        },
        transform: Transform.default()
            .SetPosition(
                VectorUtil.Subtract(
                    DeterminePosition(new Vector3(0 + world.center, 2 + world.center, 0 + world.center)),
                    new Vector3(0, tileSize.y * 1.19, -tileSize.z / 2)

                ))
            .SetScale(VectorUtil.Multiply(tileSize, 0.15)),
        velocity: {
            current: Vector3.zero(),
        },
        targetArray: (v) => objects.mesh.static.push(v),

    })

    // Create a hole in starting floor, { tileSize: 2 }
    DeleteTileWithOffset(new Vector3(1, 1, -3));

    // Create path out of hole
    for (let x = 1; x <= 3; x++) {
        CreateTileWithOffset(new Vector3(x, 0, -3), f2, { tileSize: 2 })

    }

    CreateTileWithOffset(new Vector3(1, 2, -3), c1, { tileSize: 1 })
    CreateTileWithOffset(new Vector3(2, 2, -3), c5, { tileSize: 0 })
    CreateTileWithOffset(new Vector3(3, 2, -3), c1, { tileSize: 1 })


    // Create left hallway
    for (let z = -4; z >= -7; z--) {
        CreateTileWithOffset(new Vector3(3, 0, z), f1, { tileSize: 2 });
        CreateTileWithOffset(new Vector3(3, 2, z), c2, { tileSize: 2 });

    }

    //Create Right hallway
    for (let z = -2; z <= 1; z++) {

        CreateTileWithOffset(new Vector3(3, 0, z), f1, { tileSize: 2 });
        CreateTileWithOffset(new Vector3(3, 2, z), c2, { tileSize: 2 });

    }


    // Create connectors to other hallway
    for (let x = 3; x < 7; x++) {
        for (let z = -7; z <= 1; z += 8) {
            CreateTileWithOffset(new Vector3(x, 0, z), f1, { tileSize: 2 });
            CreateTileWithOffset(new Vector3(x, 2, z), c3, { tileSize: 2 });
        }
    }

    // Create left wall, {tileSize: 2}
    for (let x = 3; x < 7; x++) {
        CreateTileWithOffset(new Vector3(x, 1, -8), w1, { tileSize: 2 });
    }

    for (let x = 3; x < 7; x++) {
        CreateTileWithOffset(new Vector3(x, 1, 2), x != 4 ? w1 : w2, { tileSize: x != 4 ? 2 : 0 });
    }

    // Create block to the right of the door
    CreateTileWithOffset(new Vector3(7, 1, 1), w1, { tileSize: 2 })


    CreateTileWithOffset(new Vector3(7, 0, 0), f2, { tileSize: 2 })
    CreateTileWithOffset(new Vector3(7, 2, 0), c3, { tileSize: 2 })

    for (let x = 4; x <= 5; x++) {
        for (let z = -6; z < 1; z++) {
            CreateTileWithOffset(new Vector3(x, 1, z), w1, { tileSize: 2 });
        }
    }


    for (let z = -1; z >= -7; z--) {
        CreateTileWithOffset(new Vector3(7, 1, z), w1, { tileSize: 2 })
    }

    // Create other hallway
    for (let z = -7; z <= 1; z++) {
        CreateTileWithOffset(new Vector3(6, 0, z), f1, { tileSize: 2 });
        CreateTileWithOffset(new Vector3(6, 2, z), c3, { tileSize: 2 });
    }

    for (let z = -4; z >= -7; z--) {
        CreateTileWithOffset(new Vector3(2, 1, z), w1, { tileSize: 2 });
    }

    for (let z = -2; z <= 1; z++) {
        CreateTileWithOffset(new Vector3(2, 1, z), w1, { tileSize: 2 });
    }

    CreateTileWithOffset(new Vector3(2, 1, -4), w1, { tileSize: 2 });

    const floor2 = "ConcreteFloor_02_64";

    region = 1;

    // CreateTileWithOffset(new Vector3(8, -2, 0), "Grid_001_9_Base_003", { tileSize: 3 });

    // Generate tunnel
    CreateTileWithOffset(new Vector3(7, -1, 0), f1, { tileSize: 2 });
    // Skip the exit tile
    // CreateTileWithOffset(new Vector3(9, -1, 0), floor, { tileSize: 2 });
    CreateTileWithOffset(new Vector3(8, -1, 1), f1, { tileSize: 2 });
    CreateTileWithOffset(new Vector3(8, -1, -1), f1, { tileSize: 2 });


    CreateTileWithOffset(new Vector3(9, 0, 0), f1, { tileSize: 2 });
    CreateTileWithOffset(new Vector3(8, 0, 1), f1, { tileSize: 2 });
    CreateTileWithOffset(new Vector3(8, 0, -1), f1, { tileSize: 2 });
    CreateTileWithOffset(new Vector3(8, 2, 0), c1, { tileSize: 2 });

    CreateTileWithOffset(new Vector3(9, 1, 0), w1, { tileSize: 2 });
    CreateTileWithOffset(new Vector3(8, 1, 1), w1, { tileSize: 2 });
    CreateTileWithOffset(new Vector3(8, 1, -1), w1, { tileSize: 2 });

    CreateTileWithOffset(new Vector3(9, -2, 0), "ConcreteFloor_Hazard_Full_01_64", { tileSize: 2 });

    for (y = -1; y <= 0; y++) {
        for (let z = 1; z <= 2; z++) {
            CreateTileWithOffset(new Vector3(9, y, z), w1, { tileSize: 2 });
        }

        for (let z = -1; z >= -2; z--) {
            CreateTileWithOffset(new Vector3(9, y, z), w1, { tileSize: 2 });

        }

        for (let x = 9; x < 15; x++) {
            CreateTileWithOffset(new Vector3(x, y, -3), w1, { tileSize: 2 });
            CreateTileWithOffset(new Vector3(x, y, 3), w1, { tileSize: 2 });
        }

        for (let z = -2; z <= 2; z++) {
            CreateTileWithOffset(new Vector3(15, y, z), w1, { tileSize: 2 });
        }
    }

    for (let x = 10; x < 15; x++) {
        for (let z = 2; z >= -2; z--) {
            for (y = -2; y <= 1; y += 3) {
                CreateTileWithOffset(new Vector3(x, y, z), floor2)
            }
        }
    }
    // EnemyManager.SpawnEnemy({
    //         spawnPos: new Vector3(3700, 2500, 2500)
    //     });
    //      EnemyManager.SpawnEnemy({
    //         spawnPos: new Vector3(3700, 2500, 2600)
    //     });
    //      EnemyManager.SpawnEnemy({
    //         spawnPos: new Vector3(3700, 2500, 2700)
    //     });
    //      EnemyManager.SpawnEnemy({
    //         spawnPos: new Vector3(3700, 2500, 2560)
    //     });
    //      EnemyManager.SpawnEnemy({
    //         spawnPos: new Vector3(3700, 2500, 2511)
    //     });


    DeleteTileWithOffset(new Vector3(6, 0, 0));
    CreateTileWithOffset(new Vector3(6, 0, 0), f2, { tileSize: 2 });

    const door = CreateTileWithOffset(new Vector3(9, -1, 0), floor2);

    door.properties.destructable = {
        can: true,
        sound: sounds.spark
    };


    const platform = CreateTileWithOffset(new Vector3(8, 0, 0), f1)
    objects.RemoveItemFromArray(platform, objects.mesh.static);
    objects.mesh.other.push(platform);
    platform.properties.name = "Plat";
    // platform.properties.static=false;


    const obj = new TransObject({
        transform: Transform.default().SetPosition(DeterminePosition(new Vector3(8 + world.center, -1 + world.center, 0 + world.center))).SetScale(tileSize),
        properties: {
            name: "Button",
            static: true,
            raycastable: true
        },
        components: {
            collider: BoxCollider.default().SetTrigger(true),
        },
        velocity: {
            current: Vector3.zero(),
        },
        OnRaycast: (mesh) => {
            console.log(mesh);
            if (!mesh.moving) {
                const door = door;

                Time.LerpOverTime(door.transform.position, new Vector3(door.transform.position.x, mesh.moved ? 55 : 155, door.transform.position.z), {
                    set: (v) => door.transform.position = v,
                    start: () => mesh.moving = true,
                    end: () => mesh.moving = false,
                }, 4000)
                mesh.moved = !mesh.moved;
            }
        }
    })


    // Transparents 

    // Transparent objects must be created as the last objects in the scene, 
    // or they will incorrectly cull faces that can be seen through them
    // They must also be in any mesh array other than static, so that they are rendered after static

    MeshCreator.CreateMesh({
        shape: "cube",
        properties: {
            raycastable: true,
            name: "Glass",
            texture: textures.paths.glass,
            targetSize: -1.3,
            destructable: {
                can: true,
                sound: sounds.glass_break
            }
        },
        components: {
            collider: BoxCollider.default(),
        },
        transform: Transform.default()
            .SetPosition(
                DeterminePosition(new Vector3(-1 + world.center, 1 + world.center, -4 + world.center))
            )

            .SetScale(VectorUtil.Multiply(tileSize, 1)),
        velocity: {
            current: Vector3.zero(),
        },
        targetArray: (v) => objects.mesh.transparent.push(v),
    })

    MeshCreator.CreateMesh({
        shape: "cube",
        properties: {
            raycastable: true,
            name: "StandardObject",
            texture: textures.paths.glass,
            targetSize: -1.3,
            destructable: {
                can: true,
                sound: sounds.glass_break
            }
        },
        components: {
            collider: BoxCollider.default(),
        },
        transform: Transform.default()
            .SetPosition(
                DeterminePosition(new Vector3(3 + world.center, 1 + world.center, -4 + world.center))
            )

            .SetScale(VectorUtil.Multiply(tileSize, 1)),
        velocity: {
            current: Vector3.zero(),
        },
        targetArray: (v) => objects.mesh.transparent.push(v),
    })

    // Create Button
    {
        const base = CreateTileWithOffset(new Vector3(3, 1, -5), w1);
        // 30 is a junk coord
        const button = CreateTileAt(new Vector3(3, 30, -5), c2);
        button.properties.name = "Button";
        button.properties.destructable = {
            can: true,
            sound: sounds.spark,
            On: () => {
                const plat = objects.FindFirstByName("Plat", objects.mesh.other);

                Global.Time.LerpOverTime(plat.transform.position, VectorUtil.Add(plat.transform.position, VectorUtil.MultiplyVector(new Vector3(0, -2, 0), tileSize)), {
                    update: (v) => plat.transform.position = v,
                    start: () => plat.properties.static = false,
                    end: () => {
                        plat.properties.static = false
                    },
                }, 5_000)

                console.log(plat);
            }
        }


        base.transform.scale = new Vector3(
            tileSize.x / 15,
            tileSize.y / 7,
            tileSize.z / 15
        )

        base.transform.position = new Vector3(
            base.transform.position.x,
            base.transform.position.y - (tileSize.y / 2 - base.transform.scale.y / 2),
            base.transform.position.z + tileSize.z / 2.5
        )

        button.transform.scale = new Vector3(
            base.transform.scale.x,
            base.transform.scale.y / 3,
            base.transform.scale.z
        )

        button.transform.position = VectorUtil.Add(
            base.transform.position,
            new Vector3(
                0,
                (base.transform.scale.y / 2) + (button.transform.scale.y / 2),
                0
            )
        )
    }






    return tr;
}