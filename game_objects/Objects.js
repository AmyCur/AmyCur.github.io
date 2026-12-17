
//? Vital object that contains all of the objects


 class Objects {
    // Stores variables of type Mesh
    mesh = {
        enemies: [],
        static: [],
        other: [],
        colliders: [],
        transparent: [],

        GetAll() {
            return this.static.concat(this.other, this.colliders, this.transparent, this.enemies);
        }
    }

    // Stores variables of type TransObject
    trans = {
        // Player, camera and other required objects
        core: [],
        other: [],
        triggers: [],

        GetAll() {
            return this.core.concat(this.other, this.triggers);
        }

    }

    lights = {
        point: [],

        GetAll(){
            return this.point;
        }
    }

    particles = {
        systems: [],

        GetAll(){
            return this.systems;
        }
    }

    FindAllByName(name, location) {
        if (name === null) console.error("To find something by name, you need a name");

        const objs = []
        const target = location !== null ? location : this.GetAllTransObjects();

        for (const i of target) {
            if (i.properties.name === name) objs.push(i);
        }

        return objs.length > 0 ? objs : null;
    }

    FindFirstByName(name = null, location = null) {
        if (name === null) console.error("To find something by name, you need a name");

        const target = location !== null ? location : this.GetAllTransObjects();

        for (const i of target) {
            if (i.properties.name === name) return i;
        }

        return null;
    }

    GetAllColliderObjects() {
        let colObjs = [];
        const allObj = this.GetAllTransObjects();
        for (let obj of allObj) {
            if (obj.components?.collider !== undefined) {
                colObjs.push(obj);
            }
        }

        return colObjs;
    }

    RemoveItemFromArray(item, array) {
        const index = array.indexOf(item);
        if (index > -1) return array.splice(index, 1);
        return array;
    }

    GetAllRaycastableObjects() {
        const raycastables = [];
        const allObjs = this.GetAllTransObjects();

        for (let obj of allObjs) {
            if (obj["properties"].raycastable === true) raycastables.push(obj);
        }

        return raycastables;
    }

    GetAllTransObjects() {
        const allMesh = this.mesh.GetAll();
        const allTrans = this.trans.GetAll();
        const allLight = this.lights.GetAll();
        const allParticleSystems = this.particles.GetAll();

        return allMesh.concat(allTrans, allLight, allParticleSystems);
    }

    GetAllNonStaticTransObjects(){
        const at = this.GetAllTransObjects();
        const allNonStatic = [];
        
        at.forEach((t) => {
            if(t.properties?.static==false) allNonStatic.push(t);
        })

        return allNonStatic;
    }

    MoveAllObjects() {
        const all = this.GetAllTransObjects();
        for (let obj of all) {
            obj.HandleVelocity();
        }
    }

}

 const objects = new Objects();