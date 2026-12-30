using System.Reflection;
using Path = System.IO.Path;
using System.Runtime.Loader;
using Effekseer;
using Effekseer.Data;
using Effekseer.Data.Value;

// Original meteor contact: incandescent shockfront, radial cinders and rising dust.
// No texture/model/sound resources. Authored with the actual editor's Core API.
class Program
{
    static void Range(FloatWithRandom f,float min,float max){f.SetMin(min);f.SetMax(max);}
    static void Vec(Vector3DWithRandom v,float x1,float x2,float y1,float y2,float z1,float z2){Range(v.X,x1,x2);Range(v.Y,y1,y2);Range(v.Z,z1,z2);}
    static void Basic(Node n,string nome,int quantidade,int vidaMin,int vidaMax,float fade,AlphaBlendType blend){
        n.Name.SetValue(nome);n.CommonValues.MaxGeneration.Value.SetValue(quantidade);n.CommonValues.Life.SetMin(vidaMin);n.CommonValues.Life.SetMax(vidaMax);n.CommonValues.GenerationTime.SetCenter(1);n.CommonValues.GenerationTimeOffset.SetCenter(0);
        n.RendererCommonValues.AlphaBlend.SetValue(blend);n.RendererCommonValues.ZWrite.SetValue(false);n.RendererCommonValues.ZTest.SetValue(true);
        n.RendererCommonValues.FadeOutType.SetValue(RendererCommonValues.FadeOutMethod.WithinLifetime);n.RendererCommonValues.FadeOut.Frame.SetValue(fade);
    }
    static void Sprite(Node n,int r,int g,int b,int a,float minX,float maxX,float minY,float maxY){
        n.DrawingValues.Type.SetValue(RendererValues.ParamaterType.Sprite);n.DrawingValues.Sprite.Billboard.SetValue(RendererValues.BillboardType.RotatedBillboard);
        var sp=n.DrawingValues.Sprite;sp.Color.SetValue(RendererValues.SpriteParamater.ColorType.Fixed);sp.Color_Fixed_LL.SetValue(r,g,b,0);sp.Color_Fixed_LR.SetValue(r,g,b,0);sp.Color_Fixed_UL.SetValue(r,g,b,a);sp.Color_Fixed_UR.SetValue(r,g,b,a);sp.Position.SetValue(RendererValues.SpriteParamater.PositionType.Fixed);sp.Position_Fixed_UL.X.SetValue(-.12f);sp.Position_Fixed_UR.X.SetValue(.12f);n.LocationValues.Type.SetValue(LocationValues.ParamaterType.PVA);
        n.ScalingValues.Type.SetValue(ScaleValues.ParamaterType.PVA);Vec(n.ScalingValues.PVA.Scale,minX,maxX,minY,maxY,1,1);
        n.RotationValues.Type.SetValue(RotationValues.ParamaterType.PVA);Vec(n.RotationValues.PVA.Rotation,0,0,0,0,-180,180);Vec(n.RotationValues.PVA.Velocity,0,0,0,0,-8,8);
    }
    static void Author(string output){
        Core.Initialize();Core.New();
        // Dusty radial ground shock, longer and heavier than an arrow strike.
        var ring=Core.Root.Children[0];Basic(ring,"Onda de choque",1,28,28,20,AlphaBlendType.Add);
        ring.DrawingValues.Type.SetValue(RendererValues.ParamaterType.Ring);
        var r=ring.DrawingValues.Ring;r.Billboard.SetValue(RendererValues.BillboardType.Billboard);r.VertexCount.SetValue(64);
        r.Outer_Fixed.Location.X.SetValue(1.0f);r.Inner_Fixed.Location.X.SetValue(.72f);r.CenterRatio_Fixed.SetValue(.38f);
        r.OuterColor_Fixed.SetValue(255,210,125,0);r.CenterColor_Fixed.SetValue(255,245,192,200);r.InnerColor_Fixed.SetValue(255,215,153,0);
        ring.ScalingValues.Type.SetValue(ScaleValues.ParamaterType.SinglePVA);
        Range(ring.ScalingValues.SinglePVA.Scale,.18f,.18f);Range(ring.ScalingValues.SinglePVA.Velocity,.045f,.045f);
        Range(ring.ScalingValues.SinglePVA.Acceleration,-.0011f,-.0011f);
        // Hot, long embers with ballistic arcs, quick initial impulse and gravity.
        var spark=Core.Root.AddChild();Basic(spark,"Estilhacos incandescentes",16,20,33,15,AlphaBlendType.Add);
        Sprite(spark,255,174,72,255,.105f,.17f,.26f,.42f);
        Vec(spark.LocationValues.PVA.Location,-.08f,.08f,.06f,.12f,-.08f,.08f);
        Vec(spark.LocationValues.PVA.Velocity,-.085f,.085f,.055f,.145f,-.085f,.085f);
        Vec(spark.LocationValues.PVA.Acceleration,0,0,-.008f,-.008f,0,0);
        // A compact white-hot pulse, then warmer cinders. Contrasts against the
        // dark terrain without replacing the readable radius of the actual hit.
        var core=Core.Root.AddChild();Basic(core,"Facho branco e ouro",5,11,18,9,AlphaBlendType.Add);
        Sprite(core,255,238,170,250,.16f,.23f,.36f,.57f);
        Vec(core.LocationValues.PVA.Location,-.06f,.06f,.04f,.12f,-.06f,.06f);
        Vec(core.LocationValues.PVA.Velocity,-.040f,.040f,.085f,.12f,-.040f,.040f);
        Vec(core.LocationValues.PVA.Acceleration,0,0,-.006f,-.006f,0,0);
        Vec(core.RotationValues.PVA.Rotation,0,0,0,0,-20,20);
        Vec(core.RotationValues.PVA.Velocity,0,0,0,0,-2,2);
        // Dense, nonadditive dust blooms spread outward, then dissipate.
        var dust=Core.Root.AddChild();Basic(dust,"Nuvem de choque e cinzas",10,31,45,24,AlphaBlendType.Blend);
        dust.CommonValues.GenerationTime.SetCenter(1.5f);
        Sprite(dust,163,125,95,160,.22f,.36f,.22f,.38f);
        Vec(dust.LocationValues.PVA.Location,-.18f,.18f,.02f,.12f,-.18f,.18f);
        Vec(dust.LocationValues.PVA.Velocity,-.040f,.040f,.018f,.040f,-.040f,.040f);
        Vec(dust.LocationValues.PVA.Acceleration,0,0,-.0009f,-.0009f,0,0);
        Vec(dust.ScalingValues.PVA.Velocity,.004f,.008f,.004f,.008f,0,0);
        Vec(dust.RotationValues.PVA.Velocity,0,0,0,0,-2,2);
        Core.SaveAsXmlDocument(Core.Root).Save(output);Console.WriteLine("WD_EFFEKSEER_METEOR_PROJECT_OK "+output);
    }
    static int Main(string[] args){if(args.Length!=2)return 2;var lib=Path.GetFullPath(args[0]);AssemblyLoadContext.Default.Resolving+=(ctx,n)=>{var p=Path.Combine(lib,n.Name+".dll");return File.Exists(p)?ctx.LoadFromAssemblyPath(p):null;};Environment.SetEnvironmentVariable("PATH",lib+Path.PathSeparator+Environment.GetEnvironmentVariable("PATH"));try{Author(Path.GetFullPath(args[1]));return 0;}catch(Exception e){Console.Error.WriteLine(e);return 1;}}
}
