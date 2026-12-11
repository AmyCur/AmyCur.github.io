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

    const floor = "Brick_20";
    const wall = "Brick_21";
    const retro = "Tile_03";
    const mechanical = "Metal_Panel_Base_003_Trims";

    region = 0;

    // Create staring hall

    for (let x = -1; x < 1; x++) {
        for (let z = 1; z > -5; z -= 5) {
            CreateTileWithOffset(new Vector3(x, 1, z), wall, { tileSize: 2.3 });
        }
    }

    for (let z = 0; z < 5; z++) {
        // floor, { tileSize: 2.3 }s
        for (let x = -1; x < 1; x++) {
            for (let y = 0; y <= 2; y += 2) {
                CreateTileWithOffset(new Vector3(x, y, -z), floor, { tileSize: 2.3 });

            }
        }

        // wall, {tileSize: 2.3}s
        for (let x = -2; x <= 1; x += 3) {
            CreateTileWithOffset(new Vector3(x, 1, -z), wall, { tileSize: 2.3 })
        }
    }

    // Create a hole in starting floor, { tileSize: 2.3 }
    DeleteTileWithOffset(new Vector3(1, 1, -3));

    // Create path out of hole
    for (let x = 1; x <= 3; x++) {
        for (let y = 0; y <= 2; y += 2) {
            CreateTileWithOffset(new Vector3(x, y, -3), floor, { tileSize: 2.3 })
        }

    }

    // Create left hallway
    for (let z = -4; z >= -7; z--) {
        for (let y = 0; y <= 2; y += 2) {
            CreateTileWithOffset(new Vector3(3, y, z), floor, { tileSize: 2.3 });
        }
    }

    //Create Right hallway
    for (let z = -2; z <= 1; z++) {
        for (let y = 0; y <= 2; y += 2) {
            CreateTileWithOffset(new Vector3(3, y, z), floor, { tileSize: 2.3 });
        }
    }


    // Create connectors to other hallway
    for (let x = 3; x < 7; x++) {
        for (let z = -7; z <= 1; z += 8) {
            for (let y = 0; y <= 2; y += 2) {
                CreateTileWithOffset(new Vector3(x, y, z), floor, { tileSize: 2.3 });
            }
        }
    }

    // Create left wall, {tileSize: 2.3}
    for (let x = 3; x < 7; x++) {
        CreateTileWithOffset(new Vector3(x, 1, -8), wall, { tileSize: 2.3 });
    }

    for (let x = 3; x < 7; x++) {
        CreateTileWithOffset(new Vector3(x, 1, 2), wall, { tileSize: 2.3 });
    }

    // Create block to the right of the door
    CreateTileWithOffset(new Vector3(7, 1, 1), wall, { tileSize: 2.3 })
    for (let y = 0; y <= 2; y += 2) {

        CreateTileWithOffset(new Vector3(7, y, 0), floor, { tileSize: 2.3 })
    }
    for (let x = 4; x <= 5; x++) {
        for (let z = -6; z < 1; z++) {
            CreateTileWithOffset(new Vector3(x, 1, z), wall, { tileSize: 2.3 });
        }
    }


    for (let z = -1; z >= -7; z--) {
        CreateTileWithOffset(new Vector3(7, 1, z), wall, { tileSize: 2.3 })
    }

    // Create other hallway
    for (let z = -7; z <= 1; z++) {
        for (let y = 0; y <= 2; y += 2) {
            CreateTileWithOffset(new Vector3(6, y, z), floor, { tileSize: 2.3 });
        }
    }

    for (let z = -4; z >= -7; z--) {
        CreateTileWithOffset(new Vector3(2, 1, z), wall, { tileSize: 2.3 });
    }

    for (let z = -2; z <= 1; z++) {
        CreateTileWithOffset(new Vector3(2, 1, z), wall, { tileSize: 2.3 });
    }

    CreateTileWithOffset(new Vector3(2, 1, -4), wall, { tileSize: 2.3 });

    const floor2 = "ConcreteFloor_02_64";

    region = 1;

    // CreateTileWithOffset(new Vector3(8, -2, 0), "Grid_001_9_Base_003", { tileSize: 3 });

    // Generate tunnel
    CreateTileWithOffset(new Vector3(7, -1, 0), floor, { tileSize: 2.3 });
    // Skip the exit tile
    // CreateTileWithOffset(new Vector3(9, -1, 0), floor, { tileSize: 2.3 });
    CreateTileWithOffset(new Vector3(8, -1, 1), floor, { tileSize: 2.3 });
    CreateTileWithOffset(new Vector3(8, -1, -1), floor, { tileSize: 2.3 });


    CreateTileWithOffset(new Vector3(7, 0, 0), floor, { tileSize: 2.3 });
    CreateTileWithOffset(new Vector3(9, 0, 0), floor, { tileSize: 2.3 });
    CreateTileWithOffset(new Vector3(8, 0, 1), floor, { tileSize: 2.3 });
    CreateTileWithOffset(new Vector3(8, 0, -1), floor, { tileSize: 2.3 });
    CreateTileWithOffset(new Vector3(8, 2, 0), floor, { tileSize: 2.3 });

    CreateTileWithOffset(new Vector3(9, 1, 0), wall, { tileSize: 2.3 });
    CreateTileWithOffset(new Vector3(8, 1, 1), wall, { tileSize: 2.3 });
    CreateTileWithOffset(new Vector3(8, 1, -1), wall, { tileSize: 2.3 });

    CreateTileWithOffset(new Vector3(9, -2, 0), "ConcreteFloor_Hazard_Full_01_64", { tileSize: 2 });

    for (y = -1; y <= 0; y++) {
        for (let z = 1; z <= 2; z++) {
            CreateTileWithOffset(new Vector3(9, y, z), wall, { tileSize: 2.3 });
        }

        for (let z = -1; z >= -2; z--) {
            CreateTileWithOffset(new Vector3(9, y, z), wall, { tileSize: 2.3 });

        }

        for (let x = 9; x < 15; x++) {
            CreateTileWithOffset(new Vector3(x, y, -3), wall, { tileSize: 2.3 });
            CreateTileWithOffset(new Vector3(x, y, 3), wall, { tileSize: 2.3 });
        }

        for (let z = -2; z <= 2; z++) {
            CreateTileWithOffset(new Vector3(15, y, z), wall, { tileSize: 2.3 });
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

    
    const door = CreateTileWithOffset(new Vector3(9, -1, 0), floor2);

    
    const platform = CreateTileWithOffset(new Vector3(8, 0, 0), floor)
    objects.RemoveItemFromArray(platform, objects.mesh.static);
    objects.mesh.other.push(platform);
    platform.properties.name="Plat";
    // platform.properties.static=false;


    const obj = new TransObject({
        transform: Transform.default().SetPosition(DeterminePosition(new Vector3(8 + world.center, -1 + world.center, 0+world.center))).SetScale(tileSize),
        properties: {
            name: "Button",
            static: true,
            raycastable: true
        },
        components: {
            collider: BoxCollider.default().SetTrigger(true),
        },
        velocity:{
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

    console.log(obj)


    return null;
}