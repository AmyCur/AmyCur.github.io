
 const Debug = {
  object: {
    objectText: document.getElementById("ObjectText"),

    PrintAllObjects() {
      const allMeshNames = objects.mesh.GetAll().map(a => "\n" + a.properties.name);
      const allTransNames = objects.trans.GetAll().map(a => "\n" + a.properties.name);

      this.objectText.innerHTML = "<h2>Mesh</h2>".concat(allMeshNames, "<h2>Trans</h2>", allTransNames);      
    }
  }


}