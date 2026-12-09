

 class EnemyManager {

    types = [
        new EnemyType("fly", 300, 10, 0.3),
        new EnemyType("ground", 200, 5, 0.4)
    ];

    theta = 0;

    GetRandomType() {
        let sumOfWeights = 0;

        for (const v of this.types) {
            // This is the dumbest thing i have ever seen
            sumOfWeights += v.weight;
        }

        const randint = Random.RandInt(0, sumOfWeights);

        sumOfWeights = 0;

        for (const v of this.types) {
            if (randint > sumOfWeights + v.weight) {
                sumOfWeights += v.weight;
            }
            else {
                return v;
            }
        }

    }

    static enemySpawnRadius = 30;
    static lastEnemySpawnTick = 0;



    static GetRandomVectorAroundThePlayer() {
        const theta = MathUtil.clamp((Math.random() * 360) * MathUtil.Deg2Rad, 3, 8);
        const pp = player.transform.position;
        return new Vector3(pp.x + (Math.cos(theta) * this.enemySpawnRadius), pp.y, pp.z + (Math.sin(theta) * this.enemySpawnRadius));
    }

    HandleAI() {
        for (let i = 0; i < objects.mesh.enemies.length; i++) {
            const m = objects.mesh.enemies[i];

            // m.parent.transform.position.y = m.parent.transform.position.y; 

            // m.transform.rotation.y = VectorUtil.GetDotProduct2D(player.transform.position, m.transform.position);
            

            const enem = objects.mesh.enemies[i].components.enemy;


            if (enem.intelligent) {

                enem.GetStationary();

                if (enem.stationary) {

                    enem.Attack();

                }
                else {
                    enem.MoveToTargetPositon();
                }
            }
        }
    }

    static Update(tick, enemySpawnInterval) {
        if (Math.floor(tick) % enemySpawnInterval === 0 && Math.floor(tick) !== this.lastEnemySpawnTick) {
            EnemyManager.SpawnEnemy();

            this.lastEnemySpawnTick = Math.floor(tick);
        }
    }

    static GetEnemyStats(enemy) {
        const posAroundPlayer = this.GetRandomVectorAroundThePlayer();

        if (enemy.name === "fly") {
            posAroundPlayer.y = 5;
        }


        return {
            pos: posAroundPlayer,
            damage: enemy.damage,
            speed: enemy.speed,
        }
    }

    static SpawnEnemy(enemyData) {
        // const spawnHoard = Random.RandInt(0, 10) === 0;
        // let type = this.GetRandomType();
        // const spawnHoard = Random.RandInt(0, 10) === 0;
        // if (spawnHoard) type = this.types[1];
        // const iterations = spawnHoard ? 5 : 1;

        const mesh = EnemyManager.CreateEnemyMesh({
            spawnPos: enemyData.spawnPos,
        });

    }

    static CreateEnemyMesh(enemy) {
        enemy.enemy = new Enemy();

        console.log(enemy);
        let sp = this.GetRandomVectorAroundThePlayer();

        for (let i = 0; i < 100; i++) {
            if (!ColliderUtils.IsColliding(sp, Vector3.zero())) break;
            sp = this.GetRandomVectorAroundThePlayer();
        }
        console.log(sp);
        console.log(sp)
        sp.y = 15;


        const mesh = MeshCreator.CreateMesh({
            shape: "cube",
            properties: {
                name: "Enemy",
                raycastable: true,
                texture: textures.paths.koopa
            },
            components: {
                collider: BoxCollider.default()
            },
            transform: Transform.default().SetPosition(enemy.spawnPos).SetScalef(100,100,100),
            velocity: {
                current: Vector3.zero()
            },
            targetArray: (v) => objects.mesh.enemies.push(v),
            tileType: "clamp",
            startPos: enemy.spawnPos
        })

        enemy.enemy.parent = mesh;
        mesh.components.enemy = enemy.enemy;
        
        console.log(mesh);
        
        return mesh;
    }


}

 const EController = new EnemyManager();