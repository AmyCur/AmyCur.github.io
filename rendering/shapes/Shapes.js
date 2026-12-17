
 function GetShape(shape){
    
    // Check if its a string
    if(!TypeUtil.IsTargetType(shape, "")) console.error(`${shape} is not string`);

    shape=shape.toLowerCase();
    
    if(shape=="cube" || shape=="plane") return GetCube();

    switch(shape){
        case "model":
            return LoadObj();
        default:
            console.error(`${shape} does not exist!`);
            return null;
        
    }
}