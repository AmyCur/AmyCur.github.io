"use strict";

// Everything must be static
class EnemyManager {

    static target = player;
    static speed = .1;
    static stoppingDistance = 55;
    static damage = 10;



    static DeterminePlayerDistance(e){
        return VectorUtil.Subtract(this.target.transform.position, e.transform.position);
    }

    static HandleAttack(e){
        e.attack.CheckCD();
    }

    static #HandleAI(){

        const enemies = objects.mesh.enemies;

        // If there are no enemies, dont do anything
        if(enemies.length == 0) return;

        enemies.forEach((e) => {
            // Get player distance (to get length)
            const tv = this.DeterminePlayerDistance(e);
            // Get Length
            const ltv = VectorUtil.GetLength(tv);
            // Normalize and then multiply by speed, to get the actual movement vector
            const ntv = VectorUtil.Multiply(VectorUtil.Normalize(tv), this.speed);
            
            if(ltv > this.stoppingDistance) e.AddVelocity(ntv);  
            else this.HandleAttack(e);

            e.transform.rotation = VectorUtil.RotateTowards(e.transform.position, this.target.transform.position)
        })
        
    }

    static CreateEnemy(data){
        const e = MeshCreator.CreateStandardMesh(data);
        e.health=100;
        e.alpha=0;
        e.properties.static = false;

        e.attack = new Attack(1, 10, () => {
            const attackChance = MathUtil.clamp(Math.ceil(player.speed.length()*10), 0, 30);
            console.log(attackChance);


            if(Random.RandInt(0, 101) >= attackChance) player.TakeDamage(this.damage);

            e.attack.Cooldown();
        })

        return e;
    }

    static Update(){
        this.#HandleAI();
    }
}