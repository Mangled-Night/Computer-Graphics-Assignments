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
    static buffer;


    constructor()
    {
        super(1);
        this.X = [9999, -9999];
        this.Y = [9999, -9999];
        this.Z = [9999, -9999];
        this.tempX = [];
        this.tempY = [];
        this.tempZ = [];
        this.temp = [];
        if(!AABBCollider.buffer) {AABBCollider.createBuffer(); }
    }

    static createBuffer()
    {
        this.buffer = gl.createBuffer();
    }


    AlignVerts(verts, loc, rot, scl) 
    {
        this.X = [9999, -9999];
        this.Y = [9999, -9999];
        this.Z = [9999, -9999];

        //scale
        for (let i = 0; i < verts.length; i += 3) 
        {    
            verts[i] *= scl[0]
            verts[i+1] *= scl[1];
            verts[i+2] *= scl[2];
        } 
        var center = [0, 0, 0];


        //Translate and Rotate
        for (let i = 0; i < verts.length; i += 3) 
        {
            var rotated = this.Rotate(verts[i], verts[i + 1], verts[i+2], center, rot);

            // Apply translation to the rotated vertex
            verts[i] = rotated.x + loc[0];
            verts[i + 1] = rotated.y + loc[1];
            verts[i + 2] = rotated.z + loc[2];

            //Update min/max 
            this.X[0] = Math.min(this.X[0], verts[i]);
            this.X[1] = Math.max(this.X[1], verts[i]);
    
            this.Y[0] = Math.min(this.Y[0], verts[i + 1]);
            this.Y[1] = Math.max(this.Y[1], verts[i + 1]);
    
            this.Z[0] = Math.min(this.Z[0], verts[i + 2]);
            this.Z[1] = Math.max(this.Z[1], verts[i + 2]);
        } 

        return verts;
    }

    TempUpdate(vel, avel)
    {
        this.temp = this.verticies.slice();  
        this.tempX = [9999, -9999];
        this.tempY = [9999, -9999];
        this.tempZ = [9999, -9999];

        // Compute center of the shape
        let center = [0, 0, 0];
        for (let i = 0; i < this.temp.length; i += 3) {
            center[0] += this.temp[i];
            center[1] += this.temp[i + 1];
            center[2] += this.temp[i + 2];
        }
        center[0] /= this.temp.length / 3;
        center[1] /= this.temp.length / 3;
        center[2] /= this.temp.length / 3;
    
        // Translate and rotate 
        for (let i = 0; i < this.temp.length; i += 3) {
            let rotated = this.Rotate(this.temp[i], this.temp[i + 1], this.temp[i + 2], center, avel);
    
            // Apply translation to rotated verticies
            this.temp[i] = rotated.x + vel[0];
            this.temp[i + 1] = rotated.y + vel[1];
            this.temp[i + 2] = rotated.z + vel[2];
    
            // Update min/max bounds
            this.tempX[0] = Math.min(this.tempX[0], this.temp[i]);
            this.tempX[1] = Math.max(this.tempX[1], this.temp[i]);
    
            this.tempY[0] = Math.min(this.tempY[0], this.temp[i + 1]);
            this.tempY[1] = Math.max(this.tempY[1], this.temp[i + 1]);
    
            this.tempZ[0] = Math.min(this.tempZ[0], this.temp[i + 2]);
            this.tempZ[1] = Math.max(this.tempZ[1], this.temp[i + 2]);
        }
    }

    DrawCollider()
    {
        gl.bindBuffer(gl.ARRAY_BUFFER, AABBCollider.buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
            this.X[0], this.Y[0], this.Z[0],
            this.X[1], this.Y[0], this.Z[0],
            this.X[1], this.Y[0], this.Z[1],
            this.X[0], this.Y[0], this.Z[1],
            
            this.X[0], this.Y[1], this.Z[0],
            this.X[1], this.Y[1], this.Z[0],
            this.X[1], this.Y[1], this.Z[1],
            this.X[0], this.Y[1], this.Z[1],
        ]), gl.STATIC_DRAW);

        var positionAttribLocation = gl.getAttribLocation(program, 'vertPosition');
        gl.vertexAttribPointer(
            positionAttribLocation, // Attribute location
            3, // Number of elements per attribute
            gl.FLOAT, // Type of elements
            gl.FALSE,
            3 * Float32Array.BYTES_PER_ELEMENT, // Size of an individual vertex
            0 // Offset from the beginning of a single vertex to this attribute
        );
        gl.enableVertexAttribArray(positionAttribLocation);

        gl.uniform3fv(gl.getUniformLocation(program, "loc"), [0, 0, 0]);
        gl.uniform3fv(gl.getUniformLocation(program, "rot"), [0, 0, 0]);
        gl.uniform3fv(gl.getUniformLocation(program, "scl"), [1, 1, 1]);
        gl.uniform1i(gl.getUniformLocation(program, "bypass_lighting"), true);
        gl.uniform3fv(gl.getUniformLocation(program, "color"), [0, 0, 1]);
        gl.uniform1i(gl.getUniformLocation(program, "faceCam"), false);
        gl.drawArrays(gl.POINTS, 0, 8);
    }

    UpdateVerts()
    {
        this.verticies = this.temp.slice();
        this.X = this.tempX.slice();
        this.Y = this.tempY.slice();
        this.Z = this.tempZ.slice();

        this.temp = [];
        this.tempX = [];
        this.tempY = [];
        this.tempZ = [];
    }

    Rotate(X, Y, Z, center, angles) {
        // Translate the point to the origin
        let tx = X - center[0];
        let ty = Y - center[1];
        let tz = Z - center[2];
    
        // Convert degrees to radians
        let radX = angles[0] * (Math.PI / 180);
        let radY = angles[1] * (Math.PI / 180);
        let radZ = angles[2] * (Math.PI / 180);
    
        // Compute rotation matrices
        let cosX = Math.cos(radX), sinX = Math.sin(radX);
        let cosY = Math.cos(radY), sinY = Math.sin(radY);
        let cosZ = Math.cos(radZ), sinZ = Math.sin(radZ);
    
        // Apply X-axis rotation
        let y1 = ty * cosX - tz * sinX;
        let z1 = ty * sinX + tz * cosX;
    
        // Apply Y-axis rotation
        let x2 = tx * cosY + z1 * sinY;
        let z2 = -tx * sinY + z1 * cosY;
    
        // Apply Z-axis rotation
        let x3 = x2 * cosZ - y1 * sinZ;
        let y3 = x2 * sinZ + y1 * cosZ;
    
        return {
            x: x3 + center[0],
            y: y3 + center[1],
            z: z2 + center[2]
        };
    }
    

    DetectCollision(Other)
    {
        if(Other.type == 0)
        {
            var x = Math.max(this.X[0], Math.min(Other.center[0], this.X[1]));
            var z = Math.max(this.Z[0], Math.min(Other.center[2], this.Z[1]));

            var distance = Math.sqrt(
               (x - Other.center[0]) * (x - Other.center[0]) +
              (z - Other.center[2]) * (z - Other.center[2])
        );
        
          return distance < Other.radius;
        }

        return (
            this.tempX[0] <= Other.X[1] && this.tempX[1] >= Other.X[0] &&
            this.tempY[0] <= Other.Y[1] && this.tempY[1] >= Other.Y[0] &&
            this.tempZ[0] <= Other.Z[1] && this.tempZ[1] >= Other.Z[0]
        );
    }

}

class CircleCollider extends Collider
{
    constructor()
    {
        super(0);
        this.center = [];
        this.tempCenter = [];
    }

    DetectCollision(Other)
    {
        if(Other.type == 0) 
        {
            var dx = Other.center[0] - this.center[0];
            var dz = Other.center[2] - this.center[2];
            var radiusSum = Other.radius + this.radius;
            return dx * dx + dy * dy <= radiusSum * radiusSum;
        }

        var x = Math.max(Other.X[0], Math.min(this.tempCenter[0], Other.X[1]));
        var z = Math.max(Other.Z[0], Math.min(this.tempCenter[2], Other.Z[1]));

        var distance = Math.sqrt(
               (x - this.tempCenter[0]) * (x - this.tempCenter[0]) +
              (z - this.tempCenter[2]) * (z - this.tempCenter[2])
        );
        
          return distance < this.radius;
    }

    UpdateCenter()
    {
        this.center = this.tempCenter.slice();
        this.tempCenter = [];
    }
}

class GameObject
{
    static m;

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
        this.parent;
	}
	
	Update() {}

    //Set up Buffer for rendring
	Render(prefab, multi_frame = false, frame = 0, textureBuffer = null, tile = false)
	{
        var positionAttribLocation = gl.getAttribLocation(program, 'vertPosition');
        var colorAttribLocation = gl.getAttribLocation(program, 'vertColor');
        var normalAttribLocation = gl.getAttribLocation(program, 'normal');
        var stAttribLocation = gl.getAttribLocation(program, "textureCord");

        gl.bindBuffer(gl.ARRAY_BUFFER, prefab.triBuffer);
        gl.vertexAttribPointer(
            positionAttribLocation, // Attribute location
            3, // Number of elements per attribute
            gl.FLOAT, // Type of elements
            gl.FALSE,
            3 * Float32Array.BYTES_PER_ELEMENT, // Size of an individual vertex
            0 // Offset from the beginning of a single vertex to this attribute
        );
        gl.enableVertexAttribArray(positionAttribLocation);

        if(prefab.colorBuffer != null)
        {
            gl.bindBuffer(gl.ARRAY_BUFFER, prefab.colorBuffer);
            gl.vertexAttribPointer(
                colorAttribLocation, // Attribute location
                3, // Number of elements per attribute
                gl.FLOAT, // Type of elements
                gl.FALSE,
                3 * Float32Array.BYTES_PER_ELEMENT, // Size of an individual vertex
                0 // Offset from the beginning of a single vertex to this attribute
            );
            gl.enableVertexAttribArray(colorAttribLocation);
        }
        
        //Set Normals
        gl.bindBuffer(gl.ARRAY_BUFFER, prefab.normBuffer);
        gl.vertexAttribPointer(
            normalAttribLocation, // Attribute location
            3, // Number of elements per attribute
            gl.FLOAT, // Type of elements
            gl.FALSE,
            3 * Float32Array.BYTES_PER_ELEMENT, // Size of an individual vertex
            0 // Offset from the beginning of a single vertex to this attribute
        );
        gl.enableVertexAttribArray(normalAttribLocation);

        //Set ST's
        if(prefab.ST != null)
        {
            gl.bindBuffer(gl.ARRAY_BUFFER, prefab.stBuffer);
            gl.vertexAttribPointer(
                stAttribLocation, // Attribute location
                2, // Number of elements per attribute
                gl.FLOAT, // Type of elements
                gl.FALSE,
                2 * Float32Array.BYTES_PER_ELEMENT, // Size of an individual vertex
                0 // Offset from the beginning of a single vertex to this attribute
            );
            gl.enableVertexAttribArray(stAttribLocation);

            gl.activeTexture(gl.TEXTURE0);

            if(multi_frame)
            {
                gl.bindTexture(gl.TEXTURE_2D, prefab.textureBuffer[frame]);
            }
            else
            {
                gl.bindTexture(gl.TEXTURE_2D, textureBuffer);
            }

            gl.uniform1i(gl.getUniformLocation(program, "sampler"), 0); 
            gl.uniform1i(prefab.textureLoc, 1);    

            if(tile)
            {
                gl.texParameteri(gl.TEXTURE_2D,	gl.TEXTURE_WRAP_S, gl.REPEAT); //gl.MIRRORED_REPEAT//gl.CLAMP_TO_EDGE
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT); //gl.MIRRORED_REPEAT//gl.CLAMP_TO_EDGE
            }
            else
            {
                gl.texParameteri(gl.TEXTURE_2D,	gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); //gl.MIRRORED_REPEAT//gl.CLAMP_TO_EDGE
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); //gl.MIRRORED_REPEAT//gl.CLAMP_TO_EDGE
            }

            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        }
        else { gl.uniform1i(prefab.textureLoc, false); }

        //If index buffer exists, set that too
        if(prefab.indexBuffer != null)
        {
            gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, prefab.indexBuffer);
        }


        var rRot = [
			this.rot[0] * (Math.PI / 180),  
			this.rot[1] * (Math.PI / 180), 
			this.rot[2] * (Math.PI / 180)
		];

		gl.uniform3fv(prefab.uniformLoc[0], this.loc);
		gl.uniform3fv(prefab.uniformLoc[1], rRot);
		gl.uniform3fv(prefab.uniformLoc[2], this.scl);
	}

    //Set Defaults for Rendering
    static SetBuffer(prefab)
    {
        prefab.triBuffer = gl.createBuffer();
        prefab.normBuffer = gl.createBuffer();
        prefab.stBuffer = gl.createBuffer();
        
        for(let x = 0; x < prefab.num_pic; x++)
        {
            prefab.textureBuffer[x] = gl.createTexture();
        }

        if(prefab.colors.length != 0) { prefab.colorBuffer = gl.createBuffer(); }
        if(prefab.indexBuffer == 0) { prefab.indexBuffer = gl.createBuffer(); }

        gl.bindBuffer(gl.ARRAY_BUFFER, prefab.triBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(prefab.verticies), gl.STATIC_DRAW);

        gl.bindBuffer(gl.ARRAY_BUFFER, prefab.normBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(prefab.normals), gl.STATIC_DRAW);
        if(prefab.picture_diemensions != null)
        {
            for(let x = 0; x < prefab.num_pic; x++)
            {
                gl.bindTexture(gl.TEXTURE_2D, prefab.textureBuffer[x]);
                gl.texImage2D(
                    gl.TEXTURE_2D, 
                    0, 
                    gl.RGBA, 
                    prefab.picture_diemensions[x][0], 
                    prefab.picture_diemensions[x][1], 
                    0, 
                    gl.RGBA, 
                    gl.UNSIGNED_BYTE, 
                    new Uint8Array(prefab.picture[x])
                );            
            }
        }

        if(prefab.ST != null)
        {
            gl.bindBuffer(gl.ARRAY_BUFFER, prefab.stBuffer);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(prefab.ST), gl.STATIC_DRAW);
        }

        if(prefab.colorBuffer != null)
        {
            gl.bindBuffer(gl.ARRAY_BUFFER, prefab.colorBuffer)
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(prefab.colors), gl.STATIC_DRAW);
        }

        if(prefab.indexBuffer != null) {
            gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, prefab.indexBuffer);
            gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(prefab.indices), gl.STATIC_DRAW);
        }

        var translationLocation = gl.getUniformLocation(program, "loc");
        var rotationLocation = gl.getUniformLocation(program, "rot");
        var scaleLocation = gl.getUniformLocation(program, "scl");
        prefab.uniformLoc = [translationLocation, rotationLocation, scaleLocation];
        prefab.lightingLoc = gl.getUniformLocation(program, "bypass_lighting");
        prefab.faceCam = gl.getUniformLocation(program, "faceCam");
        prefab.textureLoc = gl.getUniformLocation(program, "texture");
        prefab.pallett_swapLoc = gl.getUniformLocation(program, "swap");
        prefab.original_colorLoc = gl.getUniformLocation(program, "original_color");
        prefab.new_colorLoc = gl.getUniformLocation(program, "new_color");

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

        //Oddly have to negate z when handling camera collider
        if(this.collider.type == 1 && this.name == "Camera") { this.collider.TempUpdate([this.velocity[0], this.velocity[1], -this.velocity[2]], this.angVelocity); }
        else if(this.collider.type == 1) {this.collider.TempUpdate(this.velocity, this.angVelocity);}
        else { this.collider.tempCenter = temp_loc.slice(); }   //For Circle Colliders


        var clear = true;
        for(let so in m.solid)
        {
            if(this.name == m.solid[so].name) { continue; }
            var col = this.CheckCollisions(this, m.solid[so], false);
            if(clear && col) { clear = false;}
        }

        for(let i = 0; i < m.lights.length; i++)
        {
            if(m.lights[i].collider == null) { continue; }
            var col = this.CheckCollisions(this, m.lights[i], true);
            if(clear && col) { clear = false;}
        }

        if(this.isTrigger)
        {
            for(let tg in m.trigger)
            {
                if(this.name == "Camera" && m.trigger[tg].name == "Lazer") {continue;}
                if(this.name == m.trigger[tg].name) { continue; }   
                this.CheckCollisions(this, m.trigger[tg], true);
            }
        }

        if(clear) 
        { 
            this.loc = temp_loc.slice(); 
            this.rot = temp_rot.slice(); 
            if(this.collider.type == 1 ) { this.collider.UpdateVerts(); }
            else { this.collider.UpdateCenter(); }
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

    static Cross(a, b) {
        return [
            a[1] * b[2] - a[2] * b[1],
            a[2] * b[0] - a[0] * b[2],
            a[0] * b[1] - a[1] * b[0]
        ];
    }
    
    static Normalize(v) {
        const length = Math.sqrt(v[0]**2 + v[1]**2 + v[2]**2);
        return length === 0 ? [0, 0, 0] : [v[0]/length, v[1]/length, v[2]/length];
    }

    static Lerp(a, b, t) {
        return a + t * (b - a);
    }

    static Magnitude(v)
    {
        return Math.sqrt(v[0]**2 + v[1]**2 + v[2]**2);
    }
}



