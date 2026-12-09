
 function GetShape(shape){
    
    // Check if its a string
    if(!TypeUtil.IsTargetType(shape, "")) console.error(`${shape} is not string`);

    shape=shape.toLowerCase();
    
    switch(shape){
        case "cube":
            return GetCube();
        case "model":
            return LoadObj();
        default:
            console.error(`${shape} does not exist!`);
            return null;
        
    }
}