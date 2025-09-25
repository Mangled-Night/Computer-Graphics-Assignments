class Transform
{
    constructor()
    {
        this.forward = [0,0,1];
        this.right = [1,0,0];
        this.up = [0,1,0];
    }

    CalculateDir(RotAngles)
    {
		// All this function does is calculate the rotation for the object by combining
		// x, y, and z rotations into one R matrix which contains the rotation information 
		// for all the axies
		this.xRot = [
					[1,0,0,0],
					[0,Math.cos(RotAngles[0]),-1*Math.sin(RotAngles[0]),0],
					[0,Math.sin(RotAngles[0]),Math.cos(RotAngles[0]),0],
					[0,0,0,1]
				];		
		this.yRot = [
				[Math.cos(RotAngles[1]),0,Math.sin(RotAngles[1]),0],
				[0,1,0,0],
				[-1*Math.sin(RotAngles[1]),0,Math.cos(RotAngles[1]),0],
				[0,0,0,1]	
				];
		this.zRot = [
					[Math.cos(RotAngles[2]),-1*Math.sin(RotAngles[2]),0,0],
					[Math.sin(RotAngles[2]),Math.cos(RotAngles[2]),0,0],
					[0,0,1,0],
					[0,0,0,1]
				]

                // Final result will be the R = dirVector * xRot * yRot * zRot. This can be done in the vertex shader
		this.forward = this.crossMultiply(this.zRot,this.crossMultiply(this.yRot,this.crossMultiply(this.xRot,[0,0,1,0])))
		this.right = this.crossMultiply(this.zRot,this.crossMultiply(this.yRot,this.crossMultiply(this.xRot,[1,0,0,0])))
		this.up = this.crossMultiply(this.zRot,this.crossMultiply(this.yRot,this.crossMultiply(this.xRot,[0,1,0,0])))
	}	

    crossMultiply(M,V)
    {
        var temp = [
                    M[0][0]*V[0]+M[0][1]*V[1]+M[0][2] * V[2]+ M[0][3]*V[3],
                    M[1][0]*V[0]+M[1][1]*V[1]+M[1][2] * V[2]+ M[1][3]*V[3],
                    M[2][0]*V[0]+M[2][1]*V[1]+M[2][2] * V[2]+ M[2][3]*V[3],
                    M[3][0]*V[0]+M[3][1]*V[1]+M[3][2] * V[2]+ M[3][3]*V[3]
                    ]
        return temp;
    }
}

class Collider
{
    constructor(TYPE)
    {
        this.verticies = [];
        this.radius = 0;
        this.type = TYPE;
    }
}

class AABBCollider extends Collider
{
    constructor()
    {
        super();
        this.X = [9999, -9999];
        this.Y = [9999, -9999];
        this.tempX = [];
        this.tempY = [];
        this.temp = [];
    }

    AlignVerts(verts, loc, rot, scl) 
    {
        //scale
        for (let i = 0; i < verts.length; i += 2) 
        {    
            verts[i] *= scl[0]
            verts[i+1] *= scl[1];
        }
        
        var center = [0, 0];
        // Compute the center of the shape
        for (let i = 0; i < verts.length; i += 2) {
            center[0] += verts[i];
            center[1] += verts[i + 1];
        }
        center[0] /= verts.length / 2;
        center[1] /= verts.length / 2;

        //Translate and Rotate
        for (let i = 0; i < verts.length; i += 2) 
        {
            var rotated = this.Rotate(verts[i], verts[i + 1], center, rot[2]);

            // Apply translation to the rotated vertex
            verts[i] = rotated.x + loc[0];
            verts[i + 1] = rotated.y + loc[1];

            //Update min/max on X
            if(verts[i] < this.X[0]) { this.X[0] = verts[i]; }
            if(verts[i] > this.X[1]) { this.X[1] = verts[i]; }
            
            //Update min/max on Y
            if(verts[i+1] < this.Y[0]) { this.Y[0] = verts[i+1]; }
            if(verts[i+1] > this.Y[1]) { this.Y[1] = verts[i+1]; }
        } 

        return verts;
    }

    TempUpdate(vel, ang)
    {
        this.temp = this.verticies.slice();
        this.tempX = [9999, -9999];
        this.tempY = [9999, -9999];

        var center = [0, 0];
        for (let i = 0; i < this.temp.length; i += 2) {
            center[0] += this.temp[i];
            center[1] += this.temp[i + 1];
        }
        center[0] /= this.temp.length / 2;
        center[1] /= this.temp.length / 2;

        //Translate and Rotate
        for(let i = 0; i < this.temp.length; i+=2)
        {
            var rotated = this.Rotate(this.temp[i], this.temp[i+1], center, ang);
            this.temp[i] = rotated.x + vel[0];
            this.temp[i+1] = rotated.y + vel[1];

            //Update min/max on X
            if(this.temp[i] < this.tempX[0]) { this.tempX[0] = this.temp[i]; }
            if(this.temp[i] > this.tempX[1]) { this.tempX[1] = this.temp[i]; }
            
            //Update min/max on Y
            if(this.temp[i+1] < this.tempY[0]) { this.tempY[0] = this.temp[i+1]; }
            if(this.temp[i+1] > this.tempY[1]) { this.tempY[1] = this.temp[i+1]; }
        } 
    
        return this.temp;
    }

    UpdateVerts()
    {
        this.verticies = this.temp.slice();
        this.X = this.tempX.slice();
        this.Y = this.tempY.slice();

        this.temp = [];
        this.tempX = [];
        this.tempY = [];
    }

    Rotate(X, Y, center, ang)
    {
        var translatedX = X - center[0];
        var translatedY = Y - center[1];

        var cosTheta = Math.cos(ang * (Math.PI / 180));
        var sinTheta = Math.sin(ang * (Math.PI / 180));

        var rotatedX = translatedX * cosTheta - translatedY * sinTheta;
        var rotatedY = translatedX * sinTheta + translatedY * cosTheta;

        return {
            x: rotatedX + center[0],
            y: rotatedY + center[1]
        };
    }

    DetectCollision(Other)
    {
        if(Other.type == 0)
        {
            var x = Math.max(this.X[0], Math.min(Other.center[0], this.X[1]));
            var y = Math.max(this.Y[0], Math.min(Other.center[1], this.Y[1]));

            var distance = Math.sqrt(
               (x - Other.center[0]) * (x - Other.center[0]) +
              (y - Other.center[1]) * (y - Other.center[1])
        );
        
          return distance < Other.radius;
        }

        return (
            this.tempX[0] <= Other.X[1] &&
            this.tempX[1] >= Other.X[0] &&
            this.tempY[0] <= Other.Y[1] &&
            this.tempY[1] >= Other.Y[0]
        );
    }

}

class CircleCollider extends Collider
{
    constructor()
    {
        super();
        this.center = [];
        this.tempCenter = [];
    }

    DetectCollision(Other)
    {
        if(Other.type == 0) 
        {
            var dx = Other.center[0] - this.center[0];
            var dy = Other.center[1] - this.center[1];
            var radiusSum = Other.radius + this.radius;
            return dx * dx + dy * dy <= radiusSum * radiusSum;
        }

        var x = Math.max(Other.X[0], Math.min(this.tempCenter[0], Other.X[1]));
        var y = Math.max(Other.Y[0], Math.min(this.tempCenter[1], Other.Y[1]));

        var distance = Math.sqrt(
               (x - this.tempCenter[0]) * (x - this.tempCenter[0]) +
              (y - this.tempCenter[1]) * (y - this.tempCenter[1])
        );
        
          return distance < this.radius;
    }
}

class GameObject
{
	constructor(LOC, ROT, SCL) 
	{
		this.loc = LOC;
		this.rot = ROT;
        this.scl = SCL;
		this.isTrigger = false;
		this.velocity = [0,0,0];
		this.angVelocity = [0,0,0];
		this.name = "Default";
		this.id = 0;
		this.transform = new Transform();
		this.prefab;
        this.collider;
	}
	
	Update() {}

	Render(prefab)
	{
        var buffer = prefab.triBuffer;

        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(prefab.verticies), gl.STATIC_DRAW);

        var positionAttribLocation = gl.getAttribLocation(program, 'vertPosition');
        var colorAttribLocation = gl.getAttribLocation(program, 'vertColor');

        gl.vertexAttribPointer(
            positionAttribLocation, // Attribute location
            3, // Number of elements per attribute
            gl.FLOAT, // Type of elements
            gl.FALSE,
            6 * Float32Array.BYTES_PER_ELEMENT, // Size of an individual vertex
            0 // Offset from the beginning of a single vertex to this attribute
        );

        gl.vertexAttribPointer(
            colorAttribLocation, // Attribute location
            3, // Number of elements per attribute
            gl.FLOAT, // Type of elements
            gl.FALSE,
            6 * Float32Array.BYTES_PER_ELEMENT, // Size of an individual vertex
            3 * Float32Array.BYTES_PER_ELEMENT // Offset from the beginning of a single vertex to this attribute
        );

        gl.enableVertexAttribArray(positionAttribLocation);
        gl.enableVertexAttribArray(colorAttribLocation);

        var rRot = [
			this.rot[0] * (Math.PI / 180),  
			this.rot[1] * (Math.PI / 180), 
			this.rot[2] * (Math.PI / 180)
		];

		gl.uniform3fv(Star.uniformLoc[0], this.loc);
		gl.uniform3fv(Star.uniformLoc[1], rRot);
		gl.uniform3fv(Star.uniformLoc[2], this.scl);
	}

    static SetBuffer(prefab)
    {
        prefab.triBuffer = gl.createBuffer();

        gl.bindBuffer(gl.ARRAY_BUFFER, prefab.triBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(prefab.verticies), gl.STATIC_DRAW);

        var positionAttribLocation = gl.getAttribLocation(program, 'vertPosition');
        var colorAttribLocation = gl.getAttribLocation(program, 'vertColor');

        gl.vertexAttribPointer(
            positionAttribLocation, // Attribute location
            3, // Number of elements per attribute
            gl.FLOAT, // Type of elements
            gl.FALSE,
            6 * Float32Array.BYTES_PER_ELEMENT, // Size of an individual vertex
            0 // Offset from the beginning of a single vertex to this attribute
        );

        gl.vertexAttribPointer(
            colorAttribLocation, // Attribute location
            3, // Number of elements per attribute
            gl.FLOAT, // Type of elements
            gl.FALSE,
            6 * Float32Array.BYTES_PER_ELEMENT, // Size of an individual vertex
            3 * Float32Array.BYTES_PER_ELEMENT // Offset from the beginning of a single vertex to this attribute
        );

        gl.enableVertexAttribArray(positionAttribLocation);
        gl.enableVertexAttribArray(colorAttribLocation);

        var translationLocation = gl.getUniformLocation(program, "loc");
        var rotationLocation = gl.getUniformLocation(program, "rot");
        var scaleLocation = gl.getUniformLocation(program, "scl");
        prefab.uniformLoc = [translationLocation, rotationLocation, scaleLocation];

        // Set the default uniform values
        gl.uniform3fv(translationLocation, [0, 0, 0]);
        gl.uniform3fv(rotationLocation, [0, 0, 0]);
        gl.uniform3fv(scaleLocation, [1, 1, 1]);
    }
    
    OnTriggerEnter() {}

    OnCollisionEnter() {}

    Move()
    {
        var temp_loc = this.loc.slice();
        var temp_rot = this.rot.slice();

        for(let i = 0; i < 3; i++)
        {
            temp_loc[i] += this.velocity[i];
            temp_rot[i] += this.angVelocity[i];
        }

        if(this.collider.type == 1) { this.collider.TempUpdate(this.velocity, this.angVelocity[2]); }
        else { this.collider.tempCenter = temp_loc.slice(); }


        var clear = true;
        for(let so in m.solid)
        {
            if(this.name == m.solid[so].name) { continue; }
            var col = this.CheckCollisions(this, m.solid[so], this.isTrigger);
            if(clear && col) { clear = false;}
        }

        if(this.isTrigger)
        {
            for(let tg in m.trigger)
            {
                if(this.name == m.trigger[tg].name ||
                    (this.name == "Enemy" && m.trigger[tg].name == "Coin")
                ) { continue; }

                this.CheckCollisions(this, m.trigger[tg], this.isTrigger);
            }
        }

        if(clear) 
        { 
            this.loc = temp_loc.slice(); 
            this.rot = temp_rot.slice(); 
            if(this.collider.type == 1 ) { this.collider.UpdateVerts(); }
            else { this.collider.center = this.collider.tempCenter.slice(); this.collider.tempCenter = []; }
        }
    }

    CheckCollisions(obj1, obj2, type)
    {
        if(obj1.collider.DetectCollision(obj2.collider))
        {
            if(!type)
            {
                obj1.OnCollisionEnter(obj2);
                obj2.OnCollisionEnter(obj1);
            }
            else
            {
                obj1.OnTriggerEnter(obj2);
                obj2.OnTriggerEnter(obj1);
            }
            return true;
        }
        return false;
    }
}

