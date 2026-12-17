class Trigger extends TransObject {

  updateTicked = false;
  currentObjects = [];

  static CreateTrigger(data) {

    const tp = data.grid ? new Vector3(
      (data.position.x + world.center) * tileSize.x,
      (data.position.y + world.center) * tileSize.y,
      (data.position.z + world.center) * tileSize.z,
    ) : data.position;

    return new Trigger({
      transform: Transform.default().SetPosition(tp).SetScale(tileSize),
      velocity: {
        current: Vector3.zero(),
      },
      properties: {
        name: "New Trigger",
        static: true,

      },

      single: data.single,

      OnTriggerEnter: data.OnTriggerEnter,
      OnTriggerExit: data.OnTriggerExit,
    })
  }

  constructor(data) {
    super(data);

    this.entityOnly = true;

    // Ability for lazy collision detection
    this.lazy = false;
    this.single=data.single;

    this.OnTriggerEnter = (trans) => {
      // If the object is already in the trigger, then dont do anything with it (or if its not an entity and this is entity only)
      if (this.objectsInTrigger.includes(trans) || (this.entityOnly && !this.IsEntity(trans))) return;

      data.OnTriggerEnter(trans);
    };

    this.OnTriggerExit = (trans) => {
      objects.RemoveItemFromArray(trans, this.objectsInTrigger);
      data.OnTriggerExit(trans);
      
      if(this.single) objects.RemoveItemFromArray(this, objects.trans.triggers);
      
    };

    this.objectsInTrigger = [];

    objects.trans.triggers.push(this);
  }

  CanUpdate() {
    if (Math.floor(Global.Time.elapsed) % 2 == 0) {
      if (!this.updateTicked) {
        this.updateTicked = true;
        return true;
      }
    }
    else {
      this.updateTicked = false;
    }

    return false;
  }

  GetAllObjectsInside() {
    const objsInside = [];

    const p = this.transform.position;
    const s = VectorUtil.Multiply(this.transform.scale, 0.5);

    const minPos = VectorUtil.Subtract(p, s);
    const maxPos = VectorUtil.Add(p, s);

    const allTrans = objects.GetAllNonStaticTransObjects();

    if (allTrans.length === 0) {
      console.error("There are no non static objects in the scene");
      return;
    }

    allTrans.forEach((obj) => {
      if (VectorUtil.VectorInRange(obj.transform.position, minPos, maxPos) && obj != this) {
        objsInside.push(obj)
      }
    })

    return objsInside;

  }

  Update() {
    if (this.lazy && !this.CanUpdate()) return;

    const objsInside = this.GetAllObjectsInside();

    // Check if there is a new object in the objs inside
    objsInside.forEach((obj) => {
      if (!this.currentObjects.includes(obj)) this.OnTriggerEnter(obj);
    })

    // Check if there are any objects missing (thus they have left)
    this.currentObjects.forEach((obj) => {
      if (!objsInside.includes(obj)) {
        this.OnTriggerExit(obj);
      }
    })

    this.currentObjects = objsInside;

  }

  IsEntity(trans) {
    return trans.entity;
  }
}

