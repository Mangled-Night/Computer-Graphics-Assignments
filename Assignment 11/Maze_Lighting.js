class Light
{
    constructor(STR)
    {
        this.strength = STR;
        this.type;
    }
}
class AmbientLight extends Light
{
    constructor(STR)
    {
        super(STR);
        this.type = 0;
        this.ambient = gl.getUniformLocation(program, "ambient");
    }

    Update()
    {
        
    }

    Render()
    {
        gl.uniform1f(this.ambient, this.strength);
    }
}

class DirectionalLight extends Light
{
    constructor(DIR, STR)
    {
        super(STR);
        this.type = 1;
        this.directional = gl.getUniformLocation(program, "directional");
        this.strength_loc = gl.getUniformLocation(program, "directonal_str");
        this.direction = DIR;
    }

    Update()
    {
        
    }

    Render()
    {
        gl.uniform3fv(this.directional, this.direction);
        gl.uniform1f(this.strength_loc, this.strength);
    }
}

class PointLight extends Light
{
    constructor(POS, RAD, STR)
    {
        super(STR)
        this.type = 2;
        this.pos_loc = gl.getUniformLocation(program, "pointlight_pos_str");
        this.falloff_loc = gl.getUniformLocation(program, "pointlight_falloff");

        this.radius = RAD;
        this.pos = POS;
    }

    Update()
    {

    }


}

class Spotlight extends Light
{
    constructor(POS, DIR, DIST, ANG, STR)
    {
        super(STR);
        this.type = 3;
        this.pos = POS;
        this.dir = DIR;
        this.dist = DIST;
        this.ang = ANG;
        this.pos_str_loc = gl.getUniformLocation(program, "spotlight_pos_str");
        this.dir_ang_loc = gl.getUniformLocation(program, "spotlight_dir_ang");
        this.dist_loc = gl.getUniformLocation(program, "spotlight_falloff");  
        this.collider = new CircleCollider();
        this.org = POS;

        var deltaX = -50 + Math.random() * 100;
        var deltaZ = -50 + Math.random() * 100;
        this.lerpval = [this.org[0] + deltaX, this.org[1], this.org[2] + deltaZ];


    }

    Update()
    {
        let dx = this.pos[0] - this.lerpval[0];
        let dz = this.pos[2] - this.lerpval[2];
        let distance = Math.sqrt(dx * dx + dz * dz);
        
        if (distance > 1) {
            this.pos = this.Lerp(this.pos, this.lerpval, 0.01);
        } else {
            //this.org = [...this.lerpval]; // clone to prevent reference issues
            let deltaX = -50 + Math.random() * 100;
            let deltaZ = -50 + Math.random() * 100;
            this.lerpval = [this.org[0] + deltaX, this.org[1], this.org[2] + deltaZ];
        }

        var dist = Math.abs(this.pos[1]/this.dir[1]);
        var x = this.pos[0] + this.dir[0] * dist;
        var z = this.pos[2] + this.dir[2] * dist;
        var r = dist * Math.tan(Math.acos(this.ang));

        this.collider.center = [x, 1, z];
        this.collider.radius = r;
    }

    Lerp(a, b, t) {
        return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]), a[2] + t * (b[2] - a[2])];
    }

    OnTriggerEnter() {}
}