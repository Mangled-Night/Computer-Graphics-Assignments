class Star extends GameObject
{
    static verticies = [];
    static uniformLoc = [];
    static triBuffer;

    constructor(LOC, ROT, SCL)
    {
        super(LOC, ROT, SCL);
        this.collider = new AABBCollider();
        this.collider.verticies = this.collider.AlignVerts(
        [
            0,			0.35,
            0.15, 		0.15,
            0.15, 		-0.15,
            0,			-0.35,
            -0.15, 		-0.15,
            -0.15, 		0.15,
            0,			0.35,
        ], LOC, ROT, SCL);

        this.collider.type = 1;
        this.isTrigger = true;
        this.name = "Player";
        this.score = 0;
        this.cooldown = 0;

        if(Star.triBuffer == undefined) { Star.createBuffer(); }
    }
    
    static createBuffer()
    {
        this.verticies = [
        //	x			y			z		r  g  b
            
            //Very Top
            0,			0.35, 		0,		1, 0, 0,

            //Top Part
            0.15, 		0.15, 		0,		0, 0, 0,
            0.09,		0.15, 		-0.15,	1, 0, 1,
            -0.09,		0.15, 		-0.15,	1, 0, 1,
            -0.15,  	0.15, 		0,		0, 0, 0,
            -0.09,		0.15, 		0.15,	0, 1, 0,
            0.09,		0.15, 		0.15,	0, 1, 0,
            0.15, 		0.15, 		0,		0, 0, 0,
            

            //Very Bottom
            0,			-0.35, 		0,		0, 0, 0,

            //Bottom Part
            0.15, 		-0.15, 		0,		0, 0, 0,
            0.09,		-0.15, 		-0.15,	1, 0, 1,
            -0.09,		-0.15, 		-0.15,	1, 0, 1,
            -0.15,  	-0.15, 		0,		0, 0, 0,
            -0.09,		-0.15, 		0.15,	0, 1, 0,
            0.09,		-0.15, 		0.15,	0, 1, 0,
            0.15, 		-0.15, 		0,		0, 0, 0,

            //Middle Part
            -0.15,  	0.15, 		0,		0, 0, 0,
            -0.15,  	-0.15, 		0,		0, 0, 0,
            -0.09,		0.15, 		-0.15,	1, 0, 1,
            -0.09,		-0.15, 		-0.15,	1, 0, 1,
            0.09,		0.15, 		-0.15,	1, 0, 1,
            0.09,		-0.15, 		-0.15,	1, 0, 1,
            0.15,	  	0.15, 		0,		0, 0, 0,
            0.15,	  	-0.15, 		0,		0, 0, 0,
            0.09,		0.15, 		0.15,	0, 1, 0,
            0.09,		-0.15, 		0.15,	0, 1, 0,
            -0.09,		0.15, 		0.15,	0, 1, 0,
            -0.09,		-0.15, 		0.15,	0, 1, 0,
            -0.15,  	0.15, 		0,		0, 0, 0,
            -0.15,  	-0.15, 		0,		0, 0, 0
        ];
        super.SetBuffer(Star);        
    }

    Render()
	{
        super.Render(Star);

	    gl.drawArrays(gl.TRIANGLE_FAN, 0, 8);
		gl.drawArrays(gl.TRIANGLE_FAN, 8, 8);
		gl.drawArrays(gl.TRIANGLE_STRIP, 16, 180/6 - 16);
	}

    Update()
	{
        if(this.cooldown != 0) { this.cooldown--;}

        var moved = false;
		if(m.CheckKey("A") || m.CheckKey("D"))
		{
            var vel = (m.CheckKey("A")) ? 1.5 : 0;
			if(m.CheckKey("D")) { vel -= 1.5; }

            this.angVelocity[2] = vel;
            moved = true;	
        }
		else
		{
			this.angVelocity = [0,0,0];
		}
		//Aquire forward vector
		if(m.CheckKey("W") || m.CheckKey("S"))
		{
            var rRot = [
                this.rot[0] * (Math.PI / 180),  
                this.rot[1] * (Math.PI / 180), 
                this.rot[2] * (Math.PI / 180)
            ];

			//Calculate up vector
			this.transform.CalculateDir(rRot);
			var tv = this.transform.up;
            
            var mvSpd = (m.CheckKey("W")) ? 0.05 : 0;
            if (m.CheckKey("S")) { mvSpd -= 0.05;}

			for(let i = 0; i < 3; i++)
			{
				this.velocity[i] = tv[i] * mvSpd;
			}
            moved = true;
		}
		else
		{
			this.velocity = [0,0,0];
		}

        if(moved) { this.Move(); }

        if(m.CheckKey(" ") && this.cooldown == 0)
        {
            var b = m.CreateObject(2, Bullet, {loc: this.loc.slice(), scl: [0.25, 0.25, 0.25]});

            var rRot = [
                this.rot[0] * (Math.PI / 180),  
                this.rot[1] * (Math.PI / 180), 
                this.rot[2] * (Math.PI / 180)
            ];
            this.transform.CalculateDir(rRot);
            tv = this.transform.up;
            b.velocity = tv.map(value => value * 0.1)
            this.cooldown = 30;        
        }

	}

    OnTriggerEnter(Other)
    {
        if(Other.name == "Coin") { if(!this.id in m.garbage) { m.garbage.push(this.id); } this.score++; }
        if(Other.name == "Enemy") { if(!m.garbage.includes(this.id)) { m.garbage.push(this.id); }}
    }
}

class Wall extends GameObject
{
    static verticies = [];
    static uniformLoc = [];
    static triBuffer;

    constructor(LOC, ROT, SCL)
    {
        super(LOC, ROT, SCL);
        if(Wall.triBuffer == undefined) { Wall.createBuffer(); }
        this.collider = new AABBCollider();
        this.collider.verticies = this.collider.AlignVerts([
            -0.1,   -0.1,
            -0.1,   0.1,
            0.1,    0.1,
            0.1,    -0.1,
            -0.1,   -0.1,
        ], LOC, ROT, SCL);
        this.collider.type = 1;
        this.name = "Wall";
    }

    static createBuffer()
    {
        this.verticies = [
        //  x       y       z       r,    g,    b
            -0.1,   -0.1,   0,      0.36, 0.25, 0.2,
            -0.1,   0.1,    0,      0.36, 0.25, 0.2,
            0.1,    -0.1,   0,      0.36, 0.25, 0.2,
            0.1,    0.1,    0,      0.36, 0.25, 0.2,
        ];
        super.SetBuffer(Wall);
    }

    Render()
    {
        super.Render(Wall);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, Wall.verticies.length/6);
    }
}

class Coin extends GameObject
{
    static verticies = [];
    static uniformLoc = [];
    static triBuffer;

    constructor(LOC, ROT, SCL)
    {
        super(LOC, ROT, SCL);
        if(Coin.triBuffer == undefined) { Coin.createBuffer(); }
        this.collider = new CircleCollider();
        this.collider.radius = 0.1 * SCL[0];
        this.collider.center = LOC.slice();
        this.collider.type = 0;
        this.angVelocity = [0, 0.4, 0];
        this.name = "Coin";
    }

    static createBuffer()
    {
        this.verticies = [0, 0, 0, 1, .85, 0];
        for(let i = 0; i <= 100; i++)
        {
            var angle = (2 * Math.PI / 100) * i; 
            var x = 0.1 * Math.cos(angle) ;
            var y = 0.1 * Math.sin(angle);
            this.verticies.push(x, y, 0.01, 1, .85, 0);
        }

        for(let i = 0; i <= 100; i++)
        {
            var angle = (2 * Math.PI / 100) * i; 
            var x = 0.1 * Math.cos(angle) ;
            var y = 0.1 * Math.sin(angle);
            this.verticies.push(x, y, -0.01, 1, .85, 0);
        }
        super.SetBuffer(Coin);
    }

    Render()
    {
        super.Render(Coin)
        gl.drawArrays(gl.TRIANGLE_FAN, 0, Coin.verticies.length/6);
    }

    Update()
    {
        this.rot[1] += this.angVelocity[1];
    }

    OnTriggerEnter(Other)
    {
        if(Other.name == "Player") { if(!m.garbage.includes(this.id)) { m.garbage.push(this.id); }}
    }
}

class Enemy extends GameObject
{
    static verticies = [];
    static uniformLoc = [];
    static triBuffer;

    constructor(LOC, ROT, SCL)
    {
        super(LOC, ROT, SCL);
        this.collider = new AABBCollider();
        this.collider.verticies = this.collider.AlignVerts(
        [
            0,			0.35,
            0.15, 		0.15,
            0.15, 		-0.15,
            0,			-0.35,
            -0.15, 		-0.15,
            -0.15, 		0.15,
            0,			0.35,
        ], LOC, ROT, SCL);
        this.collider.type = 1;

        this.alive = true;
        this.isTrigger = true;
        this.name = "Enemy";
        this.velocity = [0, 0.01, 0];

        if(Enemy.triBuffer == undefined) { Enemy.createBuffer(); }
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
        super.SetBuffer(Enemy);        
    }

    Render()
	{
        super.Render(Enemy);

	    gl.drawArrays(gl.TRIANGLE_FAN, 0, 8);
		gl.drawArrays(gl.TRIANGLE_FAN, 8, 8);
		gl.drawArrays(gl.TRIANGLE_STRIP, 16, Enemy.verticies.length/6);
	}

    Update()
    {
        this.Move();
    }

    OnTriggerEnter(Other)
    {
        if(Other.name == "Wall") { this.velocity[1] *= -1; }
        if(Other.name == "Player") { if(!m.garbage.includes(Other.id)) { m.garbage.push(Other.id); }}
    }
}

class Bullet extends GameObject
{
    static verticies = [];
    static uniformLoc = [];
    static triBuffer;

    constructor(LOC, ROT, SCL)
    {
        super(LOC, ROT, SCL);
        if(Bullet.triBuffer == undefined) { Bullet.createBuffer(); }
        this.collider = new CircleCollider();
        this.collider.radius = 0.1 * SCL[0];
        this.collider.center = LOC.slice();
        this.collider.type = 0;
        this.name = "Bullet";
    }

    static createBuffer()
    {
        this.verticies = [0, 0, 0, 1, 1, 1];
        for(let i = 0; i <= 100; i++)
        {
            var angle = (2 * Math.PI / 100) * i; 
            var x = 0.1 * Math.cos(angle) ;
            var y = 0.1 * Math.sin(angle);
            this.verticies.push(x, y, 0.01, 1, .55, 0);
        }
        super.SetBuffer(Bullet);
    }

    Render()
    {
        super.Render(Bullet)
        gl.drawArrays(gl.TRIANGLE_FAN, 0, Bullet.verticies.length/6);
    }

    Update()
    {
        this.Move();
    }

    OnTriggerEnter(Other)
    {
        if (["Wall", "Enemy"].includes(Other.name)) {
            if (!m.garbage.includes(this.id)) {
                m.garbage.push(this.id);
            }
        
            if (Other.name === "Enemy" && !m.garbage.includes(Other.id)) {
                m.garbage.push(Other.id);
            }
        }
    }
}
