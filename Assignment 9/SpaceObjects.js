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
        gl.uniform2fv(this.uniformLoc[4], [0.01, 200]);
        this.cooldown = 0;
    }

    Update()
	{
        var moved = false;
		if(m.CheckKey("W") || m.CheckKey("A") || m.CheckKey("S") || m.CheckKey("D") || m.CheckKey("Q") || m.CheckKey("E"))
		{   
            //Horizontal Movement and tilt
            var mvSpdX = 0;
            var tilt = 0
            if(m.CheckKey("A")) { mvSpdX += -0.15; tilt += 1; }
			if(m.CheckKey("D")) { mvSpdX += 0.15; tilt += -1; }
            if(Math.abs(this.rot[2]) > 15 ) { if( Math.abs(this.rot[2]) >= 16) { tilt = 0; } }
            if((m.CheckKey("D") && m.CheckKey("A")) || (!m.CheckKey("A") && !m.CheckKey("D"))) { this.rot[2] = this.Lerp(this.rot[2], 0, 0.1); }
            this.angVelocity[2] = tilt;

            //Vertical Movement
            var mvSpdY = (m.CheckKey("Q")) ? -0.1: 0;
            if(m.CheckKey("E")) { mvSpdY += 0.1; }

            //Forward movement
            var mvSpdZ = 0;
            if(m.CheckKey("W")) { mvSpdZ += 0.1; }
			if(m.CheckKey("S")) { mvSpdZ -= 0.1; }
            
            //Update variables
            this.velocity[0] = mvSpdX;
            this.velocity[1] = mvSpdY;
            this.velocity[2] = mvSpdZ;
            moved = true;
		}
		else
		{
            this.rot[2] = this.Lerp(this.rot[2], 0, 0.1);
			this.velocity = [0,0,0];
		}

        if(m.CheckKey(" ") && this.cooldown == 0)
        {
            m.CreateObject(2, Lazer, {scl: [0.1, 0.1, 0.25], loc: [this.loc[0]+1, this.loc[1]-1, -this.loc[2]], rot: [15, 15, 0]});
            m.CreateObject(2, Lazer, {scl: [0.1, 0.1, 0.25], loc: [this.loc[0]-1, this.loc[1]-1, -this.loc[2]], rot: [15, -15, 0]});
            this.cooldown = 30;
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
}

class Asteroid extends GameObject
{
    static verticies = [];
    static uniformLoc = [];
    static triBuffer;

    constructor(LOC, ROT, SCL)
    {
        super(LOC, ROT, SCL);
        if(Asteroid.triBuffer == undefined) { Asteroid.createBuffer(); }
        this.collider = new AABBCollider();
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
        this.collider.type = 1;

        this.isTrigger = true;
        this.name = "Asteroid";
        this.angVelocity = [0.1 + Math.random() *0.5, 0.1 + Math.random() *0.5, 0.1 + Math.random() *0.5,];

        this.colorseed = 1 + Math.random() * 1000000;
        this.vertexseed = 1 + Math.random() * 10000;
        this.health = 3;
        this.hit = false;
    }
    
    static createBuffer()
    {
        this.verticies = [
        //	x			y			z		r  g  b
            
            //Very Top
            0,			0.35, 		0,		0, 0, 0,

            //Top Part
            0.15, 		0.15, 		0,		0, 0, 0,
            0.09,		0.15, 		-0.15,	0, 0, 0,
            -0.09,		0.15, 		-0.15,	0, 0, 0,
            -0.15,  	0.15, 		0,		0, 0, 0,
            -0.09,		0.15, 		0.15,	0, 0, 0,
            0.09,		0.15, 		0.15,	0, 0, 0,
            0.15, 		0.15, 		0,		0, 0, 0,
            

            //Very Bottom
            0,			-0.35, 		0,		0, 0, 0,

            //Bottom Part
            0.15, 		-0.15, 		0,		0, 0, 0,
            0.09,		-0.15, 		-0.15,	0, 0, 0,
            -0.09,		-0.15, 		-0.15,	0, 0, 0,
            -0.15,  	-0.15, 		0,		0, 0, 0,
            -0.09,		-0.15, 		0.15,	0, 0, 0,
            0.09,		-0.15, 		0.15,	0, 0, 0,
            0.15, 		-0.15, 		0,		0, 0, 0,

            //Middle Part
            -0.15,  	0.15, 		0,		0, 0, 0,
            -0.15,  	-0.15, 		0,		0, 0, 0,
            -0.09,		0.15, 		-0.15,	0, 0, 0,
            -0.09,		-0.15, 		-0.15,	0, 0, 0,
            0.09,		0.15, 		-0.15,	0, 0, 0,
            0.09,		-0.15, 		-0.15,	0, 0, 0,
            0.15,	  	0.15, 		0,		0, 0, 0,
            0.15,	  	-0.15, 		0,		0, 0, 0,
            0.09,		0.15, 		0.15,	0, 0, 0,
            0.09,		-0.15, 		0.15,	0, 0, 0,
            -0.09,		0.15, 		0.15,	0, 0, 0,
            -0.09,		-0.15, 		0.15,	0, 0, 0,
            -0.15,  	0.15, 		0,		0, 0, 0,
            -0.15,  	-0.15, 		0,		0, 0, 0
        ];
        super.SetBuffer(Asteroid);
    }

    Render()
	{
        super.Render(Asteroid);
        gl.uniform1f(gl.getUniformLocation(program, "colorseed"), this.colorseed);
        gl.uniform1f(gl.getUniformLocation(program, "vertexseed"), this.vertexseed);
        gl.uniform1f(gl.getUniformLocation(program, "colortrue"), 1);
        gl.uniform2fv(gl.getUniformLocation(program, "offset"), [0.4, 1.2]);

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
        this.hit = false;
    }
}

class Lazer extends GameObject
{
    static verticies = [];
    static uniformLoc = [];
    static triBuffer;

    constructor(LOC, ROT, SCL)
    {
        super(LOC, ROT, SCL);
        if(Lazer.triBuffer == undefined) { Lazer.createBuffer(); }
        this.collider = new AABBCollider();
        this.collider.verticies = this.collider.AlignVerts([
            1, 1, 2,
            -1, -1, -2
        ], LOC, ROT, SCL);
        this.collider.type = 1;
        this.name = "Lazer";

        this.velocity = [0, 0, -1];
    }

    static createBuffer()
    {
        this.verticies = [
           //Top Face
            1, 1, -2,   1.0, 0.835, 0.502,
            1, 1, 2,    1.0, 0.835, 0.502,
            -1, 1, -2,  1.0, 0.835, 0.502,
            -1, 1, 2,   1.0, 0.835, 0.502,  //Start of sides

            //Side Faces
            -1, -1, 2,  1.0, 0.835, 0.502,
            1, 1, 2,    1.0, 0.835, 0.502,
            1, -1, 2,   1.0, 0.835, 0.502,
            1, 1, -2,   1.0, 0.835, 0.502,
            1, -1, -2,  1.0, 0.835, 0.502,
            -1, 1, -2,  1.0, 0.835, 0.502,
            -1, -1, -2, 1.0, 0.835, 0.502,
            -1, 1, 2,   1.0, 0.835, 0.502,
            -1, -1, 2,  1.0, 0.835, 0.502
        ];
        super.SetBuffer(Lazer);

    }

    Render()
    {
        super.Render(Lazer);
        gl.uniform1f(gl.getUniformLocation(program, "colortrue"), 0);   //Don't alter color
        gl.uniform2fv(gl.getUniformLocation(program, "offset"), [1, 1]);    //Dont alter verticies
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, Lazer.verticies.length/6);
    }

    Update()
    {
        if(this.loc[2] >= 2000) 
            { m.DestroyObject(this.id); }
        this.Move();
    }

    OnCollisionEnter(Obj)
    {
        m.DestroyObject(this.id);
        if(!Obj.hit) { Obj.health--; Obj.hit = true; }
        if(Obj.health == 0) { m.DestroyObject(Obj.id); }
    }
}