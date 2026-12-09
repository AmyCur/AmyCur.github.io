
 class MedKit{
    constructor(heal){
        this.heal=heal;
    }

    static CreateNewMedKit(){
        const tv = EnemyManager.GetRandomVectorAroundThePlayer();

        MeshCreator.CreateMesh({
            shape: "cube",
            properties: {
                name: "MedKit",
                raycastable: false,
                texture: textures.paths.health_pack
            },            
            components: {
                collider: BoxCollider.default().SetTrigger(true)
            },
            transform: Transform.default().SetPosition(tv).SetScalef(1,.5,1),
            velocity: {
                current: Vector3.zero(),
            },
            targetArray: (v) => objects.mesh.static.push(v)
        })
    }
}