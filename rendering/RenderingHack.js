
//#region  Generation Util
function CreateGenericFloor(position = Vector3.zero(), scale = new Vector3(200, 10, 200)) {
    const texture = textures.paths.generic015;

    return MeshCreator.CreateStandardMesh({
        texture: texture,
        transform: Transform.default().SetPosition(position).SetScale(scale),
    });
}

function CreateTunnelSegment(position = Vector3.zero(), scale = new Vector3(200, 10, 200)) {



    const floor = CreateGenericFloor(position, scale);

    const wallSize = new Vector3(20, 100, scale.z);

    const wTexture = textures.paths.metalwall085a;

    const rw = MeshCreator.CreateStandardMesh({

        texture: wTexture,

        transform: Transform.default().SetPosition(VectorUtil.Add(position, new Vector3
            (
                (scale.x / 2) + scale.y,
                (wallSize.y / 2) + (scale.y / 2),
                0
            ))).SetScale(wallSize),

        targetSize: 0.75,


    });

    const lw = MeshCreator.CreateStandardMesh({

        texture: wTexture,


        transform: Transform.default().SetPosition(VectorUtil.Add(position, new Vector3
            (
                -(scale.x / 2) - scale.y,
                (wallSize.y / 2) + (scale.y / 2),
                0
            ))).SetScale(wallSize),

        targetSize: 0.75,
    });

    const ceiling = MeshCreator.CreateStandardMesh({

        texture: textures.paths.silo2_w1,

        transform: Transform.default().SetPosition(VectorUtil.Add(position, new Vector3(0, 109, 0))).SetScalef(scale.x, 10, scale.z).SetRotationf(0, 90 * MathUtil.Deg2Rad, 0),


    });

    return {
        floor: floor,
        left_wall: lw,
        right_wall: rw,
        ceiling: ceiling,
    }
}
//#endregion


 function GenerateStaticMeshs() {

    const gl = Global.gl;

    //#region First Hallway

    let floors = [];

    const ts = new Vector3(100, 10, 100);

    MeshCreator.CreateStandardMesh({

        texture: textures.paths.silo2_w1,

        transform: Transform.default().SetPositionf(ts.x / 3, 55, (ts.z / 2)).SetScalef(ts.x / 3, 100, 1),

    });

    MeshCreator.CreateStandardMesh({
        texture: textures.paths.silo2_p2b,
        transform: Transform.default().SetPositionf(0, 55, (ts.z / 2)).SetScalef(ts.x / 3, 100, 1),
    });

    MeshCreator.CreateStandardMesh({
        texture: textures.paths.silo2_w1,
        transform: Transform.default().SetPositionf(-ts.x / 3, 55, (ts.z / 2)).SetScalef(ts.x / 3, 100, 1),
    });

    for (let i = 0; i < 7; i++) {

        const tp = i - 1 >= 0 ? VectorUtil.Add(floors[i - 1].floor.transform.position, new Vector3(0, 0, -floors[i - 1].floor.transform.scale.z)) : Vector3.zero();

        console.log(floors);
        floors.push(CreateTunnelSegment(tp, ts));
    }

    const finalFloor = floors[floors.length - 1].floor;

    MeshCreator.CreateStandardMesh({

        texture: textures.paths.silo2_w1,

        transform: Transform.default().SetPositionf(ts.x / 3, 55, (ts.z / 2) + finalFloor.transform.position.z - finalFloor.transform.scale.z+3).SetScalef(ts.x / 3, 100, 1),


    });

    MeshCreator.CreateStandardMesh({

        texture: textures.paths.silo2_p2b,

        transform: Transform.default().SetPositionf(0, 55, (ts.z / 2) + finalFloor.transform.position.z - finalFloor.transform.scale.z+3).SetScalef(ts.x / 3, 100, 1),


    });

    MeshCreator.CreateStandardMesh({

        texture: textures.paths.silo2_w1,


        transform: Transform.default().SetPositionf(-ts.x / 3, 55, (ts.z / 2) + finalFloor.transform.position.z - finalFloor.transform.scale.z+3).SetScalef(ts.x / 3, 100, 1),


    });

    const door = floors[floors.length - 1].right_wall;
    door.properties.name = "Door";
    door.transform.scale=new Vector3(door.transform.scale.x*0.9, door.transform.scale.y*0.95, door.transform.scale.z);

    objects.RemoveItemFromArray(door, objects.mesh.static);
    objects.mesh.other.push(door);

    const bb = MeshCreator.CreateStandardMesh({

        texture: textures.paths.silo2_w1,

        transform: Transform.default().SetPositionf(finalFloor.transform.position.x, finalFloor.transform.position.y + 9, finalFloor.transform.position.z).SetScalef(8, 18, 8),


    });

    MeshCreator.CreateStandardMesh({

        texture: textures.paths.silo2_w1,

        transform: Transform.default().SetPositionf(finalFloor.transform.position.x, finalFloor.transform.position.y + 9, finalFloor.transform.position.z).SetScalef(8, 18, 8),

    });

    const button = MeshCreator.CreateMesh({
        shape: "cube",
        properties: {
            raycastable: true,
            name: "Button",
            texture: textures.paths.tung
        },
        components: {
            collider: BoxCollider.default(),
        },
        transform: Transform.default().SetPositionf(bb.transform.position.x, bb.transform.position.y + (bb.transform.scale.y / 2) + 2.5, bb.transform.position.z).SetScalef(8, 5, 8),
        velocity: {
            current: Vector3.zero(),
        },

        targetArray: (v) => objects.mesh.static.push(v),

        moved: false,
        moving: false,

        OnRaycast: (mesh) => {
            console.log(mesh.moving);
            if (!mesh.moving) {
                const door = objects.FindFirstByName("Door", objects.mesh.other);

                Global.Time.LerpOverTime(door.transform.position, new Vector3(door.transform.position.x, mesh.moved ? 55 : 155, door.transform.position.z), {
                    set: (v) => door.transform.position = v,
                    start: () => mesh.moving = true,
                    end: () => mesh.moving = false,
                }, 1_000)
                mesh.moved = !mesh.moved;
            }
        },
    });
    //#endregion

    const f = floors[floors.length - 1];
    floors = [f];

    const div = MeshCreator.CreateStandardMesh({

        texture: textures.paths.generic015,

        transform: Transform.default().SetPosition(VectorUtil.Add(f.floor.transform.position, new Vector3(f.floor.transform.scale.x / 2 + 10, 0, 0))).SetScale(new Vector3(20, ts.y, ts.x)),

    });

    console.log(div);





    //#region  9x9

    const firstTile = MeshCreator.CreateStandardMesh({
        texture: textures.paths.fifties_f02,
        transform: Transform.default().SetPosition(VectorUtil.Add(div.transform.position, new Vector3(div.transform.scale.x + (ts.z / 2) - ts.y, 0, 0))).SetScale(ts.SXZ()),
    });

    const secondTile = MeshCreator.CreateStandardMesh({
        texture: textures.paths.fifties_f02,
        transform: Transform.default().SetPosition(VectorUtil.Add(firstTile.transform.position, new Vector3(firstTile.transform.scale.x, 0, 0))).SetScale(ts.SXZ()),
    });

    const thirdTile = MeshCreator.CreateStandardMesh({
        texture: textures.paths.fifties_f02,
        transform: Transform.default().SetPosition(VectorUtil.Add(secondTile.transform.position, new Vector3(secondTile.transform.scale.x, 0, 0))).SetScale(ts.SXZ()),
    });

    const tiles = [firstTile, secondTile, thirdTile];
    const tileGrid = [
        [null, firstTile, null],
        [null, secondTile, null],
        [null, thirdTile, null]
    ]

    for (let i = 0; i < tiles.length; ++i) {
        const tile = tiles[i];
        for (let j = 0; j < 3; j += 2) {
            console.log(j);
            tileGrid[i][j] = MeshCreator.CreateStandardMesh({
                texture: textures.paths.fifties_f02,
                transform: Transform.default().SetPosition(VectorUtil.Add(tile.transform.position, new Vector3(0, 0, tile.transform.scale.z * (j === 0 ? 1 : -1)))).SetScale(ts.SXZ()),
            });

        }
    }

    const rampHold = tileGrid[1][2];
    //#endregion

    //#region Stairs

    const target = new Vector3(ts.SXZ().x, ts.y / 2, ts.SXZ().z / 10);

    const fs = MeshCreator.CreateStandardMesh({
        texture: textures.paths.fifties_f02,
        transform: Transform.default().SetPosition(VectorUtil.Add(rampHold.transform.position, new Vector3(0, ts.y, 0))).SetScale(target),
    });


    for (let i = 0; i < 5; ++i) {
        MeshCreator.CreateStandardMesh({
            texture: textures.paths.fifties_f02,
            transform: Transform.default().SetPosition(VectorUtil.Add(rampHold.transform.position, new Vector3(0, ts.y + (i * fs.transform.scale.y), - (i * fs.transform.scale.z)))).SetScale(target),
        });
    }


    //#endregion
    //#region Grid Walls
    {

        for (let i = 0; i < 3; ++i) {
            MeshCreator.CreateStandardMesh({
                texture: textures.paths.c1a0_labflr,
                transform: Transform.default().SetPosition(VectorUtil.Add(tileGrid[0][0].transform.position, new Vector3(i * ts.SXZ().x, 100, tileGrid[0][0].transform.scale.z))).SetScalef(ts.SXZ().x, 200, ts.SXZ().z)
            })
        }

        for (let i = 0; i < 3; ++i) {
            MeshCreator.CreateStandardMesh({
                texture: textures.paths.c1a0_labflr,
                transform: Transform.default().SetPosition(VectorUtil.Add(tileGrid[2][2].transform.position, new Vector3(tileGrid[2][2].transform.scale.x, 100, i * ts.SXZ().z))).SetScalef(ts.SXZ().x, 200, ts.SXZ().z)
            })
        }

        const tt = tileGrid[0][2];

        MeshCreator.CreateStandardMesh({
            texture: textures.paths.c1a0_labflr,
            transform: Transform.default().SetPosition(VectorUtil.Subtract(tt.transform.position, new Vector3(ts.SXZ().x, -100, 0))).SetScalef(ts.SXZ().x, 200, ts.SXZ().z)
        })

        MeshCreator.CreateStandardMesh({
            texture: textures.paths.c1a0_labflr,
            transform: Transform.default().SetPosition(VectorUtil.Subtract(tt.transform.position, new Vector3(ts.SXZ().x, -205, -ts.SXZ().z))).SetScalef(ts.SXZ().x, 200, ts.SXZ().z)
        })

        MeshCreator.CreateStandardMesh({
            texture: textures.paths.c1a0_labflr,
            transform: Transform.default().SetPosition(VectorUtil.Subtract(tt.transform.position, new Vector3(ts.SXZ().x, -205, -ts.SXZ().z * 2))).SetScalef(ts.SXZ().x, 200, ts.SXZ().z)
        })


        MeshCreator.CreateStandardMesh({
            texture: textures.paths.c1a0_labflr,
            transform: Transform.default().SetPosition(VectorUtil.Add(tt.transform.position, new Vector3(0, 100, -ts.SXZ().z))).SetScalef(ts.SXZ().x, 200, ts.SXZ().z)
        })

        MeshCreator.CreateStandardMesh({
            texture: textures.paths.c1a0_labflr,
            transform: Transform.default().SetPosition(VectorUtil.Add(tt.transform.position, new Vector3(tt.transform.scale.x * 2, 100, -ts.SXZ().z))).SetScalef(ts.SXZ().x, 200, ts.SXZ().z)
        })

        MeshCreator.CreateStandardMesh({
            texture: textures.paths.c1a0_labflr,
            transform: Transform.default().SetPosition(VectorUtil.Add(tt.transform.position, new Vector3(tt.transform.scale.x, -75, -ts.SXZ().z))).SetScalef(ts.SXZ().x, 200, ts.SXZ().z)
        })

        MeshCreator.CreateStandardMesh({
            texture: textures.paths.c1a0_labflr,
            transform: Transform.default().SetPosition(VectorUtil.Add(tileGrid[1][1].transform.position, new Vector3(0, 200, 0))).SetScalef(1000, 10, 1000)
        })
    }
    //#endregion

    const endOfGrid = MeshCreator.CreateStandardMesh({
        texture: textures.paths.fifties_f02,
        transform: Transform.default().SetPosition(VectorUtil.Add(rampHold.transform.position, new Vector3(
            0,
            ts.y + (4 * fs.transform.scale.y),
            -rampHold.transform.scale.z
        ))).SetScale(rampHold.transform.scale)
    })

    MeshCreator.CreateStandardMesh({
        texture: textures.paths.fifties_f02,
        transform: Transform.default().SetPosition(VectorUtil.Add(endOfGrid.transform.position, new Vector3(0, 0, -200-(endOfGrid.transform.scale.z/2)))).SetScalef(400,ts.y,400)
    })


    //#region  Pillars

    //* Inner

    console.log(f);

    const pillarHeight = 500;
    const pw = 20;

    // http://127.0.0.1:3000/assets/tung.png

    MeshCreator.CreateStandardMesh({
        texture: textures.paths.babfl,
        transform: Transform.default().SetPosition(VectorUtil.Add(f.floor.transform.position.ZY(), new Vector3(ts.x / 2, 0, ts.z / 2))).SetScalef(pw, pillarHeight, pw),
    });


    MeshCreator.CreateStandardMesh({
        texture: textures.paths.babfl,
        transform: Transform.default().SetPosition(VectorUtil.Add(f.floor.transform.position.ZY(), new Vector3(ts.x / 2, 0, -ts.z / 2))).SetScalef(pw, pillarHeight, pw),
    });

    //* Outer

    MeshCreator.CreateStandardMesh({
        texture: textures.paths.babfl,
        transform: Transform.default().SetPosition(VectorUtil.Add(f.floor.transform.position.ZY(), new Vector3(ts.x / 2 + 20, 0, ts.z / 2))).SetScalef(pw, pillarHeight, pw),
    });

    MeshCreator.CreateStandardMesh({
        texture: textures.paths.babfl,
        transform: Transform.default().SetPosition(VectorUtil.Add(f.floor.transform.position.ZY(), new Vector3(ts.x / 2 + 20, 0, -ts.z / 2))).SetScalef(pw, pillarHeight, pw),
    });

    //* Others

    MeshCreator.CreateStandardMesh({
        texture: textures.paths.babfl,
        transform: Transform.default().SetPosition(VectorUtil.Add(tileGrid[1][2].transform.position.ZY(), new Vector3(ts.SXZ().x / 2, 0, -ts.SXZ().z / 2))).SetScalef(pw, pillarHeight, pw),
    });

    MeshCreator.CreateStandardMesh({
        texture: textures.paths.babfl,
        transform: Transform.default().SetPosition(VectorUtil.Add(tileGrid[1][2].transform.position.ZY(), new Vector3(-ts.SXZ().x / 2, 0, -ts.SXZ().z / 2))).SetScalef(pw, pillarHeight, pw),
    });

    //#endregion






    function CreateCorners() {

        const allColliders = objects.GetAllColliderObjects();

        for (const mesh of allColliders) {

            const cp = mesh.transform.position;
            const scale = mesh.transform.scale;

            const corners = [
                // Bottom Front Left corner
                new Vector3(cp.x - (scale.x / 2), cp.y - (scale.y / 2), cp.z - (scale.z / 2)),

                // Bottom Front Right corner
                new Vector3(cp.x + (scale.x / 2), cp.y - (scale.y / 2), cp.z - (scale.z / 2)),

                // Top Front Left corner
                new Vector3(cp.x - (scale.x / 2), cp.y + (scale.y / 2), cp.z - (scale.z / 2)),

                // Top Front Right corner
                new Vector3(cp.x + (scale.x / 2), cp.y + (scale.y / 2), cp.z - (scale.z / 2)),

                // Bottom Back Left corner
                new Vector3(cp.x - (scale.x / 2), cp.y - (scale.y / 2), cp.z + (scale.z / 2)),

                // Bottom Back Right corner
                new Vector3(cp.x + (scale.x / 2), cp.y - (scale.y / 2), cp.z + (scale.z / 2)),

                // Top Back Left corner
                new Vector3(cp.x - (scale.x / 2), cp.y + (scale.y / 2), cp.z + (scale.z / 2)),

                // Top Back Right corner
                new Vector3(cp.x + (scale.x / 2), cp.y + (scale.y / 2), cp.z + (scale.z / 2)),
            ]


            // for (const cornerPos of corners) {
            const meshPos = mesh.transform.position;
            const meshScale = mesh.transform.scale;

            const colliderPositionOffset = mesh.components.collider.offset;
            const colliderScaleOffset = mesh.components.collider.scale;

            const colliderPos = VectorUtil.Add(meshPos, colliderPositionOffset);
            const colliderScale = VectorUtil.MultiplyVector(meshScale, colliderScaleOffset);

            const minBounds = VectorUtil.Subtract(colliderPos, VectorUtil.Dividef(colliderScale, 2));
            const maxBounds = VectorUtil.Add(colliderPos, VectorUtil.Dividef(colliderScale, 2));

            MeshCreator.CreateMesh({
                shape: "cube",
                properties: {
                    raycastable: true,
                    name: "Floor 2",
                    texture: textures.paths.tung
                },
                components: {
                    collider: BoxCollider.default(),
                },
                transform: Transform.default().SetPosition(minBounds).SetScalef(2, 2, 2),
                velocity: {
                    current: Vector3.zero(),
                },
                targetArray: (v) => objects.mesh.static.push(v)

            })

            MeshCreator.CreateMesh({
                shape: "cube",
                properties: {
                    raycastable: true,
                    name: "Floor 2",
                    texture: textures.paths.tung
                },
                components: {
                    collider: BoxCollider.default(),
                },
                transform: Transform.default().SetPosition(maxBounds).SetScalef(2, 2, 2),
                velocity: {
                    current: Vector3.zero(),
                },
                targetArray: (v) => objects.mesh.static.push(v)

            })
        }
    }

    // CreateCorners();





    return floors[0].floor;
}