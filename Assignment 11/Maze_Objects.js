class Camera extends GameObject
{
    constructor(LOC, ROT)
    {
        super(LOC, ROT);
        this.uniformLoc = 
            [
                gl.getUniformLocation(program, "cloc"),
                gl.getUniformLocation(program, "crot"),
                gl.getUniformLocation(program, "LR"),
                gl.getUniformLocation(program, "BT"),
                gl.getUniformLocation(program, "NF"),   
            ];
        
        this.collider = new AABBCollider();
        this.collider.type = 1;
        this.collider.verticies = this.collider.AlignVerts([
            1, 1, 1,
            -1, 1, 1,
            -1, -1, 1,
            -1, -1, 1,
            1, 1, -1,
            -1, 1, -1,
            -1, -1, -1,
            -1, -1, -1
        ], [LOC[0], LOC[1], -LOC[2]], ROT, [1, 1, 1]);
        this.name = "Camera";
        gl.uniform2fv(this.uniformLoc[2], [-100, 0.01]);
        gl.uniform2fv(this.uniformLoc[3], [-100, 0.007]);
        gl.uniform2fv(this.uniformLoc[4], [0.01, 2000]);
        this.cooldown = 0;
        this.reload = 0;
        this.bullets = 2;
        this.hp = 5;
    }

    Update()
	{
        var moved = false;
		if(m.CheckKey("W") || m.CheckKey("A") || m.CheckKey("S") || m.CheckKey("D") || m.CheckKey("Q") || m.CheckKey("E"))
		{   
            //Horizontal Movement and tilt
            var rot = 0
            if(m.CheckKey("Q")) { rot += 2.5; }
			if(m.CheckKey("E")) { rot += -2.5; }
            this.angVelocity[1] = rot;

            var negX = 0;
            if(m.CheckKey("A")) { negX += -1; }
            if(m.CheckKey("D")) { negX += 1; }

            var negZ = 0;
            if(m.CheckKey("W")) { negZ += 1; }
            if(m.CheckKey("S")) { negZ += -1; }

            var rRot = [
                this.rot[0] * (Math.PI / 180),  
                this.rot[1] * (Math.PI / 180), 
                this.rot[2] * (Math.PI / 180)
            ];
            var rotZ = rRot[1] + (Math.PI/2); //Forward Angle
            var rotX = rRot[1]; //Perpendicular angle


            //Update variables
            var x = (Math.cos(rotZ) * negZ) + (Math.cos(rotX) * negX);
            var z = (Math.sin(rotZ) * negZ) + (Math.sin(rotX) * negX);
            
            // Normalize
            var len = Math.hypot(x, z);
            if (len > 0) {
                x /= len;
                z /= len;
            }
            
            this.velocity[0] = x * 0.5; 
            this.velocity[2] = z * 0.5;
            moved = true;
		}
		else
		{
			this.velocity = [0,0,0];
		}

        if(moved) { this.Move();}
        if(this.cooldown > 0) 
        { 
            this.cooldown--; 
        }

        if(this.reload >= 0)
        {
            if(this.reload == 0) { this.bullets = 2; }
            this.reload--;
        }

        if(m.CheckKey(" ") && this.bullets > 0 && this.cooldown == 0) 
        {
            this.BulletSpray(); 
            this.bullets--;
            this.cooldown = 10;
            if(this.bullets == 0) { this.reload = 120; }
            console.log("Shoot!");
        }

        var rRot = [
            this.rot[0] * (Math.PI / 180),  
            this.rot[1] * (Math.PI / 180), 
            this.rot[2] * (Math.PI / 180)
        ];

    }
    
    Render() 
    {
        var rRot = [
			this.rot[0] * (Math.PI / 180),  
			this.rot[1] * (Math.PI / 180), 
			this.rot[2] * (Math.PI / 180)
		];

		gl.uniform3fv(this.uniformLoc[0], this.loc);
		gl.uniform3fv(this.uniformLoc[1], rRot);
    }

    OnTriggerEnter(obj)
    {
        if(obj.name == "Bad Bullet") { this.hp--; }

        if(this.hp == 0 || obj.name == "Enemy")
        {
            this.loc = [0, 1, -20];
            this.rot = [0, 0, 0];
            this.collider.verticies = this.collider.AlignVerts([
                1, 1, 1,
                -1, 1, 1,
                -1, -1, 1,
                -1, -1, 1,
                1, 1, -1,
                -1, 1, -1,
                -1, -1, -1,
                -1, -1, -1
            ], [0, 1, -140], this.rot, [1, 1, 1]);
            this.hp = 5;
        }



    }

    BulletSpray()
    {
        var rRot = [
			this.rot[0] * (Math.PI / 180),  
			-this.rot[1] * (Math.PI / 180), 
			this.rot[2] * (Math.PI / 180)
		];
        this.transform.CalculateDir(rRot);

        var forwardOffset = 0.4;   // how far in front to spawn
        var sideOffset = 0.5;    // optional side shift (like from the gun barrel)
        var heightOffset = -0.5; // lower or raise the spawn point
        
        var yRot = rRot[1]; // already flipped

        // Forward = negative Z in GLSL/WebGL
        var forwardX = Math.sin(yRot);
        var forwardZ = Math.cos(yRot);
        
        // Right vector (perpendicular to forward)
        var rightX = Math.cos(yRot);
        var rightZ = -Math.sin(yRot);
        
        // Calculate final spawn position
        var spawn_loc = [
            this.loc[0] + forwardX * forwardOffset + rightX * sideOffset,
            this.loc[1] + heightOffset,
            -this.loc[2] - (forwardZ * forwardOffset + rightZ * sideOffset)
        ];
        
        var num = 5 + Math.round(Math.random() * 7);
        var spread = 0.5; // modify x
        var height = 0.1; // modify y

        for(let i = 0; i < num; i++)
        {
            var dir = [...this.transform.forward];

            // Add random spread
            dir[0] += -spread + Math.random() * 2 * spread;  // X spread
            dir[1] += -height + Math.random() * 2 * height;  // Y arc/spread
            
            // Normalize the direction
            dir = GameObject.Normalize(dir);
            
            // Scale by bullet speed
            var speed = 1;
            var velocity = [
                dir[0] * speed,
                dir[1] * speed,
                -dir[2] * speed 
            ];
            
            var bullet = m.CreateObject(2, Sphere, {
                loc: [...spawn_loc],
                scl: [0.3, 0.3, 0.3]
            });
            bullet.velocity = velocity;
            bullet.name = "Doom Bullets";
            bullet.distance = 30;
            bullet.isTrigger = true;
            bullet.skip = true;
        }
    }
}

class Crystal extends GameObject
{
    static verticies = [];
    static uniformLoc = [];
    static normals = [];
    static colors = [];
    static lightingLoc;
    static triBuffer;
    static colorBuffer;
    static faceCam;
    static textureLoc;

    constructor(LOC, ROT, SCL)
    {
        super(LOC, ROT, SCL);
        if(Crystal.triBuffer == undefined) { Crystal.createBuffer(); }
        this.collider = new AABBCollider();
        this.collider.verticies = this.collider.AlignVerts([...Crystal.verticies], LOC, ROT, SCL);
        this.isTrigger = true;
        this.name = "Crystal";
        this.light;
    }
    
    static createBuffer()
    {
        this.verticies = [
        //	x			y			z		
            
            //Very Top
            0,			0.35, 		0,		

            //Top Part
            0.15, 		0.15, 		0,		
            0.09,		0.15, 		-0.15,	
            -0.09,		0.15, 		-0.15,	
            -0.15,  	0.15, 		0,		
            -0.09,		0.15, 		0.15,	
            0.09,		0.15, 		0.15,	
            0.15, 		0.15, 		0,		
            

            //Very Bottom
            0,			-0.35, 		0,		

            //Bottom Part
            0.15, 		-0.15, 		0,		
            0.09,		-0.15, 		-0.15,	
            -0.09,		-0.15, 		-0.15,	
            -0.15,  	-0.15, 		0,		
            -0.09,		-0.15, 		0.15,	
            0.09,		-0.15, 		0.15,	
            0.15, 		-0.15, 		0,		

            //Middle Part
            -0.15,  	0.15, 		0,		
            -0.15,  	-0.15, 		0,		
            -0.09,		0.15, 		-0.15,	
            -0.09,		-0.15, 		-0.15,	
            0.09,		0.15, 		-0.15,	
            0.09,		-0.15, 		-0.15,	
            0.15,	  	0.15, 		0,		
            0.15,	  	-0.15, 		0,		
            0.09,		0.15, 		0.15,	
            0.09,		-0.15, 		0.15,	
            -0.09,		0.15, 		0.15,	
            -0.09,		-0.15, 		0.15,	
            -0.15,  	0.15, 		0,		
            -0.15,  	-0.15, 		0,	
        ];

        this.color = new Array(this.verticies.length/3).fill(...[1, 1, 1], 0, this.verticies.length/3)

        super.SetBuffer(Crystal);
    }

    Render()
	{
        this.collider.DrawCollider();
        super.Render(Crystal);

        gl.uniform1i(Crystal.lightingLoc, true);
        gl.uniform3fv(gl.getUniformLocation(program, "color"), [0.984, 0.976, 0.827]);
        gl.uniform1i(Crystal.faceCam, false);
        gl.uniform1i(Crystal.textureLoc, false);

	    gl.drawArrays(gl.TRIANGLE_FAN, 0, 8);
		gl.drawArrays(gl.TRIANGLE_FAN, 8, 8);
		gl.drawArrays(gl.TRIANGLE_STRIP, 16, Crystal.verticies.length/3);
	}

    /*
    DrawNormals()
    {
        var buffer = gl.createBuffer();
        var verts = [];
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);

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

        gl.uniform3fv(gl.getUniformLocation(program, "loc"), this.loc);
        gl.uniform3fv(gl.getUniformLocation(program, "rot"), this.rot);
        gl.uniform3fv(gl.getUniformLocation(program, "scl"), this.scl);

        for(let i = 0; i < Asteroid.normals.length; i+=3)
        {
            var vertIndex = (i / 3) * 6;
            var vert1 = Asteroid.verticies.slice(vertIndex, vertIndex + 3);  

            var nx = Asteroid.normals[i];
            var ny = Asteroid.normals[i + 1];
            var nz = Asteroid.normals[i + 2];
        
            // Scale the normal for visibility
            var scale = 0.1;
            var endX = vert1[0] + nx * scale;
            var endY = vert1[1] + ny * scale;
            var endZ = vert1[2] + nz * scale;
        
            // Push both the start and end of the line
            verts.push(vert1[0], vert1[1], vert1[2]);
            verts.push(endX, endY, endZ);
        }
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
        gl.drawArrays(gl.LINES, 0, verts.length/3);
    }
    */

    OnTriggerEnter(obj)
    {
        console.log(obj.name);
        if(obj.name == "Camera")
        {
            m.DestroyObject(this.id);
            m.light.strength = 0;
            m.DestroyObject(this.parent);
        }
    }
}

class Plane extends GameObject
{
    static verticies = [];
    static normals = [];
    static uniformLoc = [];
    static colors = [];
    static picture;
    static picture_diemensions;
    static num_pic = 3;
    static ST = [];
    static lightingLoc;
    static textureLoc;
    static pallett_swapLoc;
    static original_colorLoc;
    static new_colorLoc;
    static triBuffer;
    static normBuffer;
    static colorBuffer;
    static faceCam;
    static textureBuffer = [];
    static stBuffer;
    static floorTextureBuffer;

    constructor(LOC, ROT, SCL)
    {
        super(LOC, ROT, SCL);
        if(Plane.triBuffer == undefined) { Plane.createBuffer(); }
        this.collider = new AABBCollider();
        this.frame = 0;
        this.counter = 0;
        this.multi_frame = false;
    }

    static createBuffer()
    {
        this.verticies = [
            -1, 0, -1,   
            -1, 0, 1,  
            1, 0, -1,    
            1, 0, 1,     
        ];

        this.normals = [
            0, 1, 0,
            0, 1, 0,
            0, 1, 0,
            0, 1, 0
        ];

        this.colors = [
            0, 1 ,0,
            0, 1 ,0,
            0, 1 ,0,
            0, 1 ,0,
        ];

        this.ST = [
            0, 0,
            0, 1,
            1, 0, 
            1, 1
        ];

        GameObject.m.GetPic("EnemyPic1", this);

        var out = GameObject.m.GetSinglePic("Floor");
        var pic = out[0]
        var dimension = out[1];

        this.floorTextureBuffer = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, this.floorTextureBuffer);
        gl.texImage2D(
            gl.TEXTURE_2D, 
            0, 
            gl.RGBA, 
            dimension[0], 
            dimension[1], 
            0, 
            gl.RGBA, 
            gl.UNSIGNED_BYTE, 
            new Uint8Array(pic)
        );   



        super.SetBuffer(Plane);
    }


    Render()
	{
        super.Render(Plane, false, 0, Plane.floorTextureBuffer, true);
        gl.uniform1i(Plane.lightingLoc, false);
        gl.uniform1i(Plane.faceCam, false);
        gl.uniform1i(Plane.textureLoc, true);
        gl.uniform1i(Plane.pallett_swapLoc, false);


	    gl.drawArrays(gl.TRIANGLE_STRIP, 0, Plane.verticies.length/3);
	}

    ChildRender(face, swap, new_color)
    {
        super.Render(Plane, true, this.frame);
        gl.uniform1i(Plane.lightingLoc, false);
        gl.uniform1i(Plane.faceCam, face);
        gl.uniform1i(Plane.pallett_swapLoc, swap);
        gl.uniform3fv(Plane.original_colorLoc, [1.0, 0.784, 0.765]);
        gl.uniform3fv(Plane.new_colorLoc, new_color);

	    gl.drawArrays(gl.TRIANGLE_STRIP, 0, Plane.verticies.length/3);
    }
}

class Cube extends GameObject
{
    static verticies = [];
    static indices = [];
    static normals = [];
    static colors = [];
    static uniformLoc = [];
    static lightingLoc;
    static triBuffer;
    static normBuffer;
    static colorBuffer;
    static indexBuffer = 0;
    static faceCam;
    static wallTextureBuffer1;
    static wallTextureBuffer2;
    static textureLoc;
    static pallett_swapLoc;
    static original_colorLoc;
    static new_colorLoc;
    static ST = [];
    static stBuffer;

    constructor(LOC, ROT, SCL, SKIP = false)
    {
        super(LOC, ROT, SCL);
        if(Cube.triBuffer == undefined) { Cube.createBuffer(); }
        this.collider = new AABBCollider();
        this.collider.verticies = this.collider.AlignVerts([
            1, 1, 1,     
            1, 1, -1,    
            -1, 1, 1,   
            -1, 1, -1,  

            //Bottom Verts
            1, -1, 1,    
            1, -1, -1,   
            -1, -1, 1,  
            -1, -1, -1,   
        ], LOC, ROT, SCL);
        this.skip = SKIP;
        this.texture = true;
        this.name = "Cube";
        this.color = [0, 0, 0];
        this.walltype = (Math.random() >= 0.5) ? 1 : 2;
    }

    static createBuffer()
    {
        this.verticies = [
        //  x   y   z    r  g  b
            //Top Verts
            1, 1, 1,        //0
            1, 1, -1,       //1
            -1, 1, 1,       //2
            -1, 1, -1,      //3
            
            //Bottom Verts
            1, -1, 1,       //4
            1, -1, -1,      //5
            -1, -1, 1,      //6
            -1, -1, -1,     //7
        ];

        this.ST =
        [
            1, 1,
            1, 0,
            0, 1,
            1, 1,

            0, 0,
            0, 1,
            1, 0,
            0, 0,
        ];

        this.colors = [
            0.4471, 0.3725, 0.2941,
            0.4471, 0.3725, 0.2941,
            0.4471, 0.3725, 0.2941,
            0.4471, 0.3725, 0.2941,
            0.4471, 0.3725, 0.2941,
            0.4471, 0.3725, 0.2941,
            0.4471, 0.3725, 0.2941,
            0.4471, 0.3725, 0.2941,
        ]

        this.indices = [
            1, 3, 0, 2, //Top Face
            5, 7, 4, 6, // Bottom Face

            //Side Faces
                // FRONT face (Z+)
            2, 6, 0,
            0, 6, 4,

                // BACK face (Z-)
            3, 1, 7,
            7, 1, 5,

                // LEFT face (X-)
            3, 7, 2,
            2, 7, 6,

                // RIGHT face (X+)
            0, 4, 1,
            1, 4, 5,
        ];
        
        this.normals = new Array(this.verticies.length).fill(0, 0, this.verticies.length);
        var share_counter = new Array(this.verticies.length/3).fill(0, 0, this.verticies.length/3);

        var swap = true;
        //Effective for triangle strip
        for(let i = 0, vert = 3; vert <= 4; i++, vert++)
        {
            var index1, index2, index3;
            index1 = this.indices[i];
            index2 = this.indices[i+1];
            index3 = this.indices[i+2];
            var all_indices = [index1, index2, index3];

            var vert1 = this.verticies.slice(index1 * 3, ((index1 + 1) * 3));
            var vert2 = this.verticies.slice(index2 * 3, ((index2 + 1) * 3));
            var vert3 = this.verticies.slice(index3 * 3, ((index3 + 1) * 3));

            var e1 = [vert1[0] - vert3[0], vert1[1] - vert3[1], vert1[2] - vert3[2]];
            var e2 = [vert1[0] - vert2[0], vert1[1] - vert2[1], vert1[2] - vert2[2]];

            norm = super.Normalize(super.Cross(e1, e2));
            if(swap) { norm[0] *= -1; norm[1] *= -1; norm[2] *= -1; }
            swap = !swap;

            for(let j = 0; j < 3; j++)
            {
                share_counter[all_indices[j]]++;

                this.normals[all_indices[j] * 3] += norm[0];
                this.normals[1 + all_indices[j] * 3] += norm[1];
                this.normals[2 + all_indices[j] * 3] += norm[2];
            }            
        }

        swap = false;
        for(let i = 4, vert = 3; vert <= 4; i++, vert++)
        {
            var index1, index2, index3;
            index1 = this.indices[i];
            index2 = this.indices[i+1];
            index3 = this.indices[i+2];
            var all_indices = [index1, index2, index3];

            var vert1 = this.verticies.slice(index1 * 3, ((index1 + 1) * 3));
            var vert2 = this.verticies.slice(index2 * 3, ((index2 + 1) * 3));
            var vert3 = this.verticies.slice(index3 * 3, ((index3 + 1) * 3));

            var e1 = [vert1[0] - vert3[0], vert1[1] - vert3[1], vert1[2] - vert3[2]];
            var e2 = [vert1[0] - vert2[0], vert1[1] - vert2[1], vert1[2] - vert2[2]];

            norm = super.Normalize(super.Cross(e1, e2));
            if(swap) { norm[0] *= -1; norm[1] *= -1; norm[2] *= -1; ;}
            swap = !swap

            for(let j = 0; j < 3; j++)
            {
                share_counter[all_indices[j]]++;

                this.normals[all_indices[j] * 3] += norm[0];
                this.normals[1 + all_indices[j] * 3] += norm[1];
                this.normals[2 + all_indices[j] * 3] += norm[2];
            }
            
        }

        
        for(let i = 8; i < this.indices.length; i +=3)
        {
            var index1, index2, index3;
            index1 = this.indices[i];
            index2 = this.indices[i+1];
            index3 = this.indices[i+2];

            var vert1 = this.verticies.slice(index1 * 3, ((index1 + 1) * 3));
            var vert2 = this.verticies.slice(index2 * 3, ((index2 + 1) * 3));
            var vert3 = this.verticies.slice(index3 * 3, ((index3 + 1) * 3));

            var e1 = [
                vert2[0] - vert1[0],
                vert2[1] - vert1[1],
                vert2[2] - vert1[2]
            ];
        
            var e2 = [
                vert3[0] - vert1[0],
                vert3[1] - vert1[1],
                vert3[2] - vert1[2]
            ];

            norm = super.Normalize(super.Cross(e1, e2));

            for(let idx of [index1, index2, index3])
            {
                share_counter[idx]++;

                this.normals[idx * 3] += norm[0];
                this.normals[1 + idx * 3] += norm[1];
                this.normals[2 + idx * 3] += norm[2];
            } 
        }
        

        //Normalize all the shared verts
        for(let i = 0, j = 0; i < this.normals.length; i+=3, j++)
        {
            var vert = this.normals.slice(i, i+3);
            vert[0] /= share_counter[j];
            vert[1] /= share_counter[j];
            vert[2] /= share_counter[j];

            var norm = super.Normalize(vert);

            this.normals[i] = norm[0];
            this.normals[i+1] = norm[1]
            this.normals[i+2] = norm[2];
        }

        
        var out = GameObject.m.GetSinglePic("Wall1");
        var pic = out[0]
        var dimension = out[1];

        this.wallTextureBuffer1 = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, this.wallTextureBuffer1);
        gl.texImage2D(
            gl.TEXTURE_2D, 
            0, 
            gl.RGBA, 
            dimension[0], 
            dimension[1], 
            0, 
            gl.RGBA, 
            gl.UNSIGNED_BYTE, 
            new Uint8Array(pic)
        );  

        
        out = GameObject.m.GetSinglePic("Wall2");
        pic = out[0]
        dimension = out[1];

        this.wallTextureBuffer2 = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, this.wallTextureBuffer2);
        gl.texImage2D(
            gl.TEXTURE_2D, 
            0, 
            gl.RGBA, 
            dimension[0], 
            dimension[1], 
            0, 
            gl.RGBA, 
            gl.UNSIGNED_BYTE, 
            new Uint8Array(pic)
        );  
        this.SetBuffer(Cube);
    }

    Render()
    {
        var buffer = (this.walltype == 1) ? Cube.wallTextureBuffer1 : Cube.wallTextureBuffer2;
        super.Render(Cube, false, 0, buffer, true);
        gl.uniform1i(Plane.lightingLoc, this.skip);
        gl.uniform3fv(gl.getUniformLocation(program, "color"), this.color);
        gl.uniform1i(Plane.faceCam, false);
        gl.uniform1i(Plane.textureLoc, this.texture);
        gl.uniform1i(Plane.pallett_swapLoc, false);

        gl.drawElements(gl.TRIANGLE_STRIP, 4, gl.UNSIGNED_SHORT, 0)
        gl.drawElements(gl.TRIANGLE_STRIP, 4, gl.UNSIGNED_SHORT, 4 * 2)
        gl.drawElements(gl.TRIANGLES, 24, gl.UNSIGNED_SHORT, 8 * 2);

    }
}

class Sphere extends GameObject
{
    static verticies = [];
    static indices = [];
    static normals = [];
    static colors = [];
    static uniformLoc = [];
    static lightingLoc;
    static triBuffer;
    static normBuffer;
    static colorBuffer;
    static indexBuffer = 0;
    static faceCam;

    constructor(LOC, ROT, SCL, DR= 10, DH= 10, COLOR = [1, 0, 0], SKIP = false)
    {
        super(LOC, ROT, SCL);
        if(Sphere.triBuffer == undefined) { Sphere.createBuffer(DR, DH, COLOR); }
        this.name = "Sphere";
        this.collider = new AABBCollider();
        this.collider.verticies = this.collider.AlignVerts([...Sphere.verticies], LOC, ROT, SCL);

        this.skip = SKIP;
        this.color = COLOR;
        this.origin = LOC;
        this.distance;
    }

    static createBuffer(dr, dh, color)
    {
        for(let h = -1; h <= 1; h += (1 / dh))
        {
            if(h == -1) { this.verticies.push(0, -1, 0); this.normals.push(0, -1, 0); this.colors.push(...color); continue; } 
            else if(h == 1) { this.verticies.push(0, 1, 0); this.normals.push(0, 1, 0); this.colors.push(...color); continue; }
            var y = Math.cos(h * Math.PI);
            var l = 0;

            for(let r = 0; r > -2 * Math.PI; r-= (2 * Math.PI)/dr)
            {
                var radius = Math.sqrt(1 - (y * y));
                var x = Math.cos(r) * radius
                var z = Math.sin(r) * radius;
                this.verticies.push(x, y, z);
                this.colors.push(...color);
                this.normals.push(...super.Normalize([x, y, z]));
                l++;
            }
        }
        
        for(let j = 0; j < dh-1; j++)
        {
            for(let i = 0; i < dr; i++)
            {
                var curVert      = (j * dr) + i + 1;
                var nextVert     = (j * dr) + ((1 + i) % dr) + 1;
                var curTopVert   = ((j + 1) * dr) + i + 1;
                var nextTopVert  = ((j + 1) * dr) + ((1 + i) % dr) + 1;

                if(j == 0)  //Triangles at bottom of sphere
                {
                    this.indices.push(0, nextVert, curVert);
                }
                if (j == dh-1) //Triangles at top of sphere
                {
                    this.indices.push(curVert, nextVert, (dh * dr)+1);
                }
                if(j < dh - 1)
                {
                    //Quads
                    this.indices.push(curVert, nextVert, curTopVert);
                    this.indices.push(curTopVert, nextVert, nextTopVert);
                }
            }
        }
        super.SetBuffer(Sphere);
    }

    Render()
    {
        super.Render(Sphere);
        gl.uniform1i(Sphere.lightingLoc, this.skip);
        gl.uniform3fv(gl.getUniformLocation(program, "color"), this.color);
        gl.uniform1i(Sphere.faceCam, false);

        gl.drawElements(gl.TRIANGLES, Sphere.indices.length, gl.UNSIGNED_SHORT, 0);
    }

    Update()
    {
        if(this.isTrigger)
        {
            this.Move();
        }
        else
        {
            for(let i = 0; i < 3; i++)
            {
                this.loc[i] += this.velocity[i];
            }
        }
        var origin_vector = [this.loc[0] - this.origin[0], 0, this.loc[2] - this.origin[2]];
        if(GameObject.Magnitude(origin_vector) >= this.distance) { m.DestroyObject(this.id); }
    }
    
    OnCollisionEnter()
    {
        m.DestroyObject(this.id);
    }

    OnTriggerEnter(obj)
    {
        if((obj.name != "Enemy" && this.name == "Bad Bullet") || (this.name == "Doom Bullet" && obj.name != "Camera"))
        {
            //console.log(obj.name);
            m.DestroyObject(this.id);
        }

    }
}

class Enemy extends Plane
{
    constructor(LOC, ROT, SCL)
    {
        var rot = [ROT[0] + 90, ROT[1], ROT[2]];
        super(LOC, rot, SCL);
        this.collider.verticies = this.collider.AlignVerts([...Plane.verticies], this.loc, this.rot, this.scl);
        this.hp = 10;
        this.tempAng = 0;
        this.name = "Enemy";
        this.speed = 0.25;
        this.isTrigger = true;
        this.multi_frame = true;
    }

    Render()
    {
        super.ChildRender(true, this.swap, this.color);
    }

    OnTriggerEnter(obj)
    {
        if(obj.name == "Doom Bullets")
        {
            console.log("Hit!");
            this.hp--;
            m.DestroyObject(obj.id);
            if(this.hp <= 0) { m.DestroyObject(this.id); }
        }
    }

}

//Randomly Move and Shoot Enemy
class Enemy1 extends Enemy
{
    constructor(LOC, ROT, SCL)
    {
        super(LOC, ROT, SCL);
        this.shoot_distance = 30;
        var ang = Math.random() * Math.PI * 2;
        this.velocity[0] = Math.sin(ang) * this.speed;
        this.velocity[2] = Math.cos(ang) * this.speed;
        this.cooldown = 0;
        this.swap = false;
        this.color = [0 , 0, 0];
    }

    OnCollisionEnter()
    {

        var ang = Math.random() * Math.PI * 2;
        this.velocity[0] = Math.sin(ang) * this.speed;
        this.velocity[2] = Math.cos(ang) * this.speed;
    }

    Update()
    {
        var player = m.player
        var dir = [player.loc[0] - this.loc[0], 0, -player.loc[2] - this.loc[2]];
        var nDir = GameObject.Normalize(dir);
        var angle = Math.atan2(nDir[0], -nDir[2]) * (180 / Math.PI);

        this.collider.verticies = this.collider.AlignVerts([...Plane.verticies], this.loc, [this.rot[0], angle, this.rot[2]], this.scl);
        this.Move();

        if(this.cooldown > 0)
        {
            this.cooldown--;
        }

        if(GameObject.Magnitude(dir) <= this.shoot_distance && this.cooldown == 0)
        {
            this.Shoot();
            this.cooldown = 30;
        }

        if(this.counter > 0) { this.counter--; }
        if(this.counter == 0) { this.frame = (this.frame + 1) % 3; this.counter = 10; }
    }

    Shoot()
    {
        var player = m.player
        var rRot = [
			this.rot[0] * (Math.PI / 180),  
			-this.rot[1] * (Math.PI / 180), 
			this.rot[2] * (Math.PI / 180)
		];
        this.transform.CalculateDir(rRot);
        
        var dir = GameObject.Normalize([player.loc[0] - this.loc[0], 0, -player.loc[2] - this.loc[2]]);
        
        var speed = 1;
        var velocity = [
            dir[0] * speed,
            0,
            dir[2] * speed 
        ];
        
        var bullet = m.CreateObject(2, Sphere, {
            loc: [...this.loc],
            scl: [1, 1, 1]
        });
        bullet.velocity = velocity;
        bullet.name = "Bad Bullet";
        bullet.distance = 100;
        bullet.isTrigger = true;
    }


}

// Randomly Walk around
class Enemy2 extends Enemy
{
    constructor(LOC, ROT, SCL)
    {
        super(LOC, ROT, SCL);
        var ang = Math.random() * Math.PI * 2;
        this.velocity[0] = Math.sin(ang) * this.speed;
        this.velocity[2] = Math.cos(ang) * this.speed;

        this.swap = true;
        this.color = [0.659, 0.020, 0.020];
    }

    OnCollisionEnter()
    {
        //this.velocity[0] *= -1
        //this.velocity[2] *= -1

        var ang = Math.random() * Math.PI * 2;
        this.velocity[0] = Math.sin(ang) * this.speed;
        this.velocity[2] = Math.cos(ang) * this.speed;
    }

    Update()
    {
        var player = m.player
        var dir = GameObject.Normalize([player.loc[0] - this.loc[0], 0, -player.loc[2] - this.loc[2]]);
        var angle = Math.atan2(dir[0], -dir[2]) * (180 / Math.PI);

        this.collider.verticies = this.collider.AlignVerts([...Plane.verticies], this.loc, [this.rot[0], angle, this.rot[2]], this.scl);
        this.Move();

        if(this.counter > 0) { this.counter--; }
        if(this.counter == 0) { this.frame = (this.frame + 1) % 3; this.counter = 10; }
    }
}

// Patrol
class Enemy3 extends Enemy
{

    constructor(LOC, ROT, SCL)
    {
        super(LOC, ROT, SCL);
        this.swap = true;
        this.color = [0.0, 0.482, 0.416];

        if(Math.random() >= 0.5)
        {
            this.velocity[0] = this.speed
        }
        else
        {
            this.velocity[2] = this.speed
        }
    }

    OnCollisionEnter()
    {
        this.velocity[0] *= -1
        this.velocity[2] *= -1
    }

    Update()
    {
        var player = m.player
        var dir = GameObject.Normalize([player.loc[0] - this.loc[0], 0, -player.loc[2] - this.loc[2]]);
        var angle = Math.atan2(dir[0], -dir[2]) * (180 / Math.PI);

        this.collider.verticies = this.collider.AlignVerts([...Plane.verticies], this.loc, [this.rot[0], angle, this.rot[2]], this.scl);
        this.Move();

        if(this.counter > 0) { this.counter--; }
        if(this.counter == 0) { this.frame = (this.frame + 1) % 3; this.counter = 10; }
    }    
}

class CrystalLight extends GameObject
{
    constructor(LOC, ROT, SCL)
    {
        super(LOC, ROT, SCL);
        this.crystal = new Crystal(LOC, ROT, SCL);
        this.light = new PointLight([LOC[0], LOC[1] + SCL[1]/2, LOC[2]], 1000, 0.3);
        

        this.crystal.id = "Trigger " + "CrystalLight_Crystal" + ": " + GameObject.m.trigger_len;
        this.crystal.name = "Crystal";
        this.crystal.light = this.light;
        this.crystal.parent = this;

        GameObject.m.visual_len++;
        GameObject.m.trigger[this.crystal.id] = (this.crystal);
        GameObject.m.lights.push(this.light);

    }

    Render()
    {
        //this.light.pos;
    }
}