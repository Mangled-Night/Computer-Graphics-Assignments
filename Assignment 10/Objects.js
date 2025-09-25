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
        gl.uniform2fv(this.uniformLoc[3], [-100, 0.01]);
        gl.uniform2fv(this.uniformLoc[4], [0.01, 2000]);
        this.cooldown = 0;
    }

    Update()
	{
        var moved = false;
		if(m.CheckKey("W") || m.CheckKey("A") || m.CheckKey("S") || m.CheckKey("D") || m.CheckKey("Q") || m.CheckKey("E"))
		{   
            //Horizontal Movement and tilt
            var rot = 0
            if(m.CheckKey("Q")) { rot += 1.5; }
			if(m.CheckKey("E")) { rot += -1.5; }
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
            
            this.velocity[0] = x; 
            this.velocity[2] = z;
            moved = true;
		}
		else
		{
			this.velocity = [0,0,0];
		}

        if(moved) { this.Move();}
        if(this.cooldown > 0) { this.cooldown--;}
    }

    Lerp(a, b, t) {
        return a + t * (b - a);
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

    OnTriggerEnter(Other)
    {
        console.log("I am seen!");
        this.loc = [0, 10, -20];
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
        ], [0, 10, 20], this.rot, [1, 1, 1]);
    }
}

class Crystal extends GameObject
{
    static verticies = [];
    static uniformLoc = [];
    static normals = [];
    static lightingLoc;
    static triBuffer;

    constructor(LOC, ROT, SCL)
    {
        super(LOC, ROT, SCL);
        if(Crystal.triBuffer == undefined) { Crystal.createBuffer(); }
        this.collider = new AABBCollider();
        /*
        this.collider.verticies = this.collider.AlignVerts([
            0, 0.35, 0,
            0.15, 0.15, 0,
            0.09, 0.15, -0.15,
            -0.09, 0.15, -0.15,
            -0.15, 0.15, 0,
            -0.09, 0.15, 0.15,
            0.09, 0.15, 0.15,
            0, -0.35, 0,
            0.15, -0.15, 0,
            0.09, -0.15, -0.15,
            -0.09, -0.15, -0.15,
            -0.15, -0.15, 0,
            -0.09, -0.15, 0.15,
            0.09, -0.15, 0.15
        ], LOC, ROT, SCL);
        */
        this.collider.type = 1;

        this.isTrigger = true;
        this.name = "Crystal";
        //this.angVelocity = [0.1 + Math.random() *0.5, 0.1 + Math.random() *0.5, 0.1 + Math.random() *0.5,];

        this.health = 3;
        this.hit = false;
    }
    
    static createBuffer()
    {
        this.verticies = [
        //	x			y			z		r  g  b
            
            //Very Top
            0,			0.35, 		0,		1, 1, 1,

            //Top Part
            0.15, 		0.15, 		0,		1, 1, 1,
            0.09,		0.15, 		-0.15,	1, 1, 1,
            -0.09,		0.15, 		-0.15,	1, 1, 1,
            -0.15,  	0.15, 		0,		1, 1, 1,
            -0.09,		0.15, 		0.15,	1, 1, 1,
            0.09,		0.15, 		0.15,	1, 1, 1,
            0.15, 		0.15, 		0,		1, 1, 1,
            

            //Very Bottom
            0,			-0.35, 		0,		1, 1, 1,

            //Bottom Part
            0.15, 		-0.15, 		0,		1, 1, 1,
            0.09,		-0.15, 		-0.15,	1, 1, 1,
            -0.09,		-0.15, 		-0.15,	1, 1, 1,
            -0.15,  	-0.15, 		0,		1, 1, 1,
            -0.09,		-0.15, 		0.15,	1, 1, 1,
            0.09,		-0.15, 		0.15,	1, 1, 1,
            0.15, 		-0.15, 		0,		1, 1, 1,

            //Middle Part
            -0.15,  	0.15, 		0,		1, 1, 1,
            -0.15,  	-0.15, 		0,		1, 1, 1,
            -0.09,		0.15, 		-0.15,	1, 1, 1,
            -0.09,		-0.15, 		-0.15,	1, 1, 1,
            0.09,		0.15, 		-0.15,	1, 1, 1,
            0.09,		-0.15, 		-0.15,	1, 1, 1,
            0.15,	  	0.15, 		0,		1, 1, 1,
            0.15,	  	-0.15, 		0,		1, 1, 1,
            0.09,		0.15, 		0.15,	1, 1, 1,
            0.09,		-0.15, 		0.15,	1, 1, 1,
            -0.09,		0.15, 		0.15,	1, 1, 1,
            -0.09,		-0.15, 		0.15,	1, 1, 1,
            -0.15,  	0.15, 		0,		1, 1, 1,
            -0.15,  	-0.15, 		0,		1, 1, 1,
        ];
        super.SetBuffer(Crystal);
    }

    Render()
	{
        super.Render(Crystal);

        gl.uniform1i(Crystal.lightingLoc, true);
        gl.uniform3fv(gl.getUniformLocation(program, "color"), [0.984, 0.976, 0.827]);

	    gl.drawArrays(gl.TRIANGLE_FAN, 0, 8);
		gl.drawArrays(gl.TRIANGLE_FAN, 8, 8);
		gl.drawArrays(gl.TRIANGLE_STRIP, 16, 180/6 - 16);
	}

    Update()
    {
        for(let i = 0; i < 3; i++)
        {
            this.rot[i] += this.angVelocity[i];
        }
        this.collider.TempUpdate(this.velocity, this.angVelocity);
        this.collider.UpdateVerts();
        this.collider.DrawCollider();
        this.hit = false;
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
}

class Plane extends GameObject
{
    static verticies = [];
    static normals = [];
    static uniformLoc = [];
    static lightingLoc;
    static triBuffer;
    static normBuffer;

    constructor(LOC, ROT, SCL)
    {
        super(LOC, ROT, SCL);
        if(Plane.triBuffer == undefined) { Plane.createBuffer(); }
        this.collider = new AABBCollider();
    }

    static createBuffer()
    {
        this.verticies = [
            -1, 0, -1,   0, 1 ,0,
            -1, 0, 1,    0, 1, 0,
            1, 0, -1,    0, 1, 0,
            1, 0, 1,     0, 1, 0
        ];

        this.normals = [
            0, 1, 0,
            0, 1, 0,
            0, 1, 0,
            0, 1, 0
        ];
        super.SetBuffer(Plane);
    }

    Render()
	{
        super.Render(Plane);
        gl.uniform1i(Plane.lightingLoc, false);

	    gl.drawArrays(gl.TRIANGLE_STRIP, 0, Plane.verticies.length/6);
        //gl.drawArrays(gl.POINTS, 0, Plane.verticies.length/6);
	}
}

class Cube extends GameObject
{
    static verticies = [];
    static indices = [];
    static normals = [];
    static uniformLoc = [];
    static lightingLoc;
    static triBuffer;
    static normBuffer;
    static indexBuffer = 0;

    constructor(LOC, ROT, SCL, SKIP = true)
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
        this.name = "Cube";
    }

    static createBuffer()
    {
        this.verticies = [
        //  x   y   z    r  g  b
            //Top Verts
            1, 1, 1,     0.4471, 0.3725, 0.2941,   //0
            1, 1, -1,    0.4471, 0.3725, 0.2941,   //1
            -1, 1, 1,    0.4471, 0.3725, 0.2941,   //2
            -1, 1, -1,   0.4471, 0.3725, 0.2941,   //3
            
            //Bottom Verts
            1, -1, 1,     0.4471, 0.3725, 0.2941,  //4
            1, -1, -1,    0.4471, 0.3725, 0.2941,  //5
            -1, -1, 1,    0.4471, 0.3725, 0.2941,  //6
            -1, -1, -1,   0.4471, 0.3725, 0.2941,  //7
        ];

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
        
        this.normals.length = this.verticies.length/2;
        this.normals.fill(0, 0, this.verticies.length/2);
        
        var share_counter = [];
        share_counter.length = this.verticies.length/6;
        share_counter.fill(0, 0, this.verticies.length/6);
        
        var swap = true;
        //Effective for triangle strip
        for(let i = 0, vert = 3; vert <= 4; i++, vert++)
        {
            var index1, index2, index3;
            index1 = this.indices[i];
            index2 = this.indices[i+1];
            index3 = this.indices[i+2];
            var all_indices = [index1, index2, index3];

            var vert1 = this.verticies.slice(index1 * 6, ((index1 + 1) * 6));
            var vert2 = this.verticies.slice(index2 * 6, ((index2 + 1) * 6));
            var vert3 = this.verticies.slice(index3 * 6, ((index3 + 1) * 6));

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
            
            var l = 0;
        }

        swap = false;
        for(let i = 4, vert = 3; vert <= 4; i++, vert++)
        {
            var index1, index2, index3;
            index1 = this.indices[i];
            index2 = this.indices[i+1];
            index3 = this.indices[i+2];
            var all_indices = [index1, index2, index3];

            var vert1 = this.verticies.slice(index1 * 6, ((index1 + 1) * 6));
            var vert2 = this.verticies.slice(index2 * 6, ((index2 + 1) * 6));
            var vert3 = this.verticies.slice(index3 * 6, ((index3 + 1) * 6));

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
            
            var l = 0;
        }

        
        for(let i = 8; i < this.indices.length; i +=3)
        {
            var index1, index2, index3;
            index1 = this.indices[i];
            index2 = this.indices[i+1];
            index3 = this.indices[i+2];

            var vert1 = this.verticies.slice(index1 * 6, ((index1 + 1) * 6));
            var vert2 = this.verticies.slice(index2 * 6, ((index2 + 1) * 6));
            var vert3 = this.verticies.slice(index3 * 6, ((index3 + 1) * 6));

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

            var l = 0;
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

        this.SetBuffer(Cube);
    }

    Render()
    {
        super.Render(Cube);
        gl.uniform1i(Plane.lightingLoc, this.skip);
        gl.uniform3fv(gl.getUniformLocation(program, "color"), [0.0275, 0.0549, 0.2686]);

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
    static uniformLoc = [];
    static lightingLoc;
    static triBuffer;
    static normBuffer;
    static indexBuffer = 0;

    constructor(LOC, ROT, SCL, DR= 10, DH= 10, COLOR = [0, 1, 0], SKIP = false)
    {
        super(LOC, ROT, SCL);
        if(Sphere.triBuffer == undefined) { Sphere.createBuffer(DR, DH, COLOR); }
        this.name = "Sphere";
        this.skip = SKIP;
        this.color = COLOR;
    }

    static createBuffer(dr, dh, color)
    {
        for(let h = -1; h <= 1; h += (1 / dh))
        {
            if(h == -1) { this.verticies.push(0, -1, 0, ...color); this.normals.push(0, -1, 0); continue; } 
            else if(h == 1) { this.verticies.push(0, 1, 0, ...color); this.normals.push(0, 1, 0); continue; }
            var y = Math.cos(h * Math.PI);
            var l = 0;

            for(let r = 0; r > -2 * Math.PI; r-= (2 * Math.PI)/dr)
            {
                var radius = Math.sqrt(1 - (y * y));
                var x = Math.cos(r) * radius
                var z = Math.sin(r) * radius;
                this.verticies.push(x, y, z, ...color);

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
        gl.uniform1i(Plane.lightingLoc, this.skip);
        gl.uniform3fv(gl.getUniformLocation(program, "color"), this.color);
        gl.drawElements(gl.TRIANGLES, Sphere.indices.length, gl.UNSIGNED_SHORT, 0);
    }
    
}

class Tree extends GameObject
{
    constructor(LOC, ROT, SCL, m)
    {
        super(LOC, ROT, SCL);
        var trunk_scl = [5 + SCL[0], 60 + SCL[1], 5 + SCL[2]];
        var trunk_loc = [LOC[0], 30 + SCL[1], LOC[2]];

        var leaves_loc = [LOC[0], 90 + LOC[1], LOC[2]];
        var leaves_scl = [30 + SCL[0], 20 + SCL[1], 30 + SCL[2]];

        this.leaves = new Sphere(leaves_loc, ROT, leaves_scl);
        this.trunk = new Cube(trunk_loc, ROT, trunk_scl, false);

        this.trunk.id = "Solid  " + "Tree_Trunk" + ": " + m.solid_len;
        this.leaves.id = "Visual " + "Tree_Leaves" + ": " + m.visual_len;
        m.solid_len++;
        m.visual_len++;

        this.leaves.name = "Leaves";
        this.trunk.name = "Trunk";

        m.visual[this.leaves.id] = this.leaves;
        m.solid[this.trunk.id] = this.trunk;
    }
}

class CrystalLight extends GameObject
{
    constructor(LOC, ROT, SCL, m)
    {
        super(LOC, ROT, SCL);
        this.crystal = new Crystal([LOC[0], 5 + LOC[1], LOC[2]], ROT, [10 + SCL[0], 10 + SCL[1], 10 + SCL[2]]);
        this.light = new PointLight([LOC[0], 5 + LOC[1], LOC[2]], 1000, 0.6);

        this.crystal.id = "Visual " + "CrystalLight_Crystal" + ": " + m.visual_len;
        this.crystal.name = "Crystal";

        m.visual_len++;
        m.visual[this.crystal.id] = (this.crystal);
        m.lights.push(this.light);
    }

    Render()
    {
        //this.light.pos;
    }
}

class Moon extends GameObject
{
    constructor(LOC, ROT, SCL, m)
    {
        super(LOC, ROT, SCL);
        this.moon = new Sphere(LOC, ROT, SCL, 100, 100, [0.8, 0.8, 0.9], true);
        this.moon.id = "Visual " + "Moon_Sphere" + ": " + m.visual_len;
        m.visual[this.moon.id] = this.moon;
        m.visual_len++;
    }
}

class Rock extends GameObject
{
    constructor(LOC, ROT, SCL, m)
    {
        super(LOC, ROT, SCL);
        this.rock = new Sphere(LOC, ROT, SCL, 7, 4, [0.1, 0.1, 0.1], true);
        this.rock.id = "Solid " + "Rock_Sphere" + ": " + m.visual_len;
        m.solid[this.rock.id] = this.rock;
        m.solid_len++;

        this.rock.collider = new AABBCollider();
        this.rock.collider.verticies = this.rock.collider.AlignVerts([
            0, 1, 0,
            0, -1, 0,
            1, 0, 0,
            -1, 0, 0,
            0, 0, -1,
            0, 0, 1
        ], LOC, ROT, SCL);
    }
}
