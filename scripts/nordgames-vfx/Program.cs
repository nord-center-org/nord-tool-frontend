using System.Reflection;
using Path = System.IO.Path;
using System.Runtime.Loader;
using Effekseer;
using Effekseer.Data;
using Effekseer.Data.Value;

// Seven original asset-free effects. Each layer has a distinct motion, lifetime and silhouette.
record Layer(string Name, int Count, int MinLife, int MaxLife, int R, int G, int B, int A,
    float MinWidth, float MaxWidth, float MinHeight, float MaxHeight, float Spread, float RiseMin, float RiseMax,
    float Gravity, float Spin, bool Add, float StartHeight = 0, float SpawnRadius = 0);
class Program {
    static void Range(FloatWithRandom f,float min,float max){ f.SetMin(min); f.SetMax(max); }
    static void Vec(Vector3DWithRandom v,float x1,float x2,float y1,float y2,float z1,float z2){ Range(v.X,x1,x2); Range(v.Y,y1,y2); Range(v.Z,z1,z2); }
    static readonly Dictionary<string,Layer[]> Presets = new() {
      ["poeira"] = new[]{ new Layer("Nuvem de terra",15,24,48,151,115,78,105,.10f,.25f,.08f,.18f,.037f,.002f,.020f,.0008f,2,false), new Layer("Graos de areia",9,13,29,205,164,105,180,.015f,.035f,.018f,.042f,.047f,.021f,.055f,-.004f,7,false) },
      ["faisca"] = new[]{ new Layer("Riscos de metal",18,10,22,255,175,59,235,.014f,.029f,.09f,.18f,.085f,.035f,.11f,-.008f,3,true),new Layer("Nucleo quente",6,5,10,255,240,184,240,.025f,.05f,.04f,.09f,.03f,.02f,.06f,-.004f,0,true) },
      ["fumaca"] = new[]{ new Layer("Camada de cinza",12,45,90,101,110,124,110,.15f,.30f,.14f,.29f,.014f,.007f,.025f,.0002f,1,false),new Layer("Vapor frio",4,32,65,163,174,186,65,.20f,.34f,.20f,.38f,.018f,.014f,.034f,.0005f,2,false) },
      ["chuva"] = new[]{ new Layer("Gotas alongadas",42,22,42,131,187,229,160,.008f,.017f,.11f,.23f,.003f,-.20f,-.12f,-.002f,0,false,2.6f,1.35f),new Layer("Salpicos de agua",12,8,15,174,218,249,100,.016f,.031f,.025f,.063f,.056f,.015f,.05f,-.006f,4,true,0,1.35f) },
      ["agua"] = new[]{ new Layer("Arco de agua",24,18,36,67,150,208,185,.027f,.055f,.045f,.09f,.08f,.05f,.13f,-.009f,3,false),new Layer("Espuma",10,9,23,181,230,248,145,.03f,.07f,.035f,.067f,.06f,.02f,.07f,-.006f,2,true) },
      ["explosao"] = new[]{ new Layer("Chama e brasa",32,9,24,255,122,30,220,.055f,.14f,.08f,.24f,.12f,.01f,.13f,-.004f,5,true),new Layer("Estilhacos",19,16,39,122,88,58,220,.025f,.08f,.045f,.11f,.10f,.06f,.14f,-.007f,9,false),new Layer("Fumaca quente",15,28,64,86,76,71,130,.14f,.27f,.14f,.25f,.05f,.011f,.05f,.0004f,2,false) },
      ["confete"] = new[]{ new Layer("Papel carmim",16,58,110,237,65,99,240,.03f,.05f,.045f,.085f,.07f,.07f,.13f,-.003f,13,false), new Layer("Papel azul",16,52,103,52,173,235,240,.03f,.05f,.045f,.085f,.07f,.07f,.13f,-.003f,11,false),new Layer("Papel ouro",16,55,109,247,199,64,240,.03f,.05f,.045f,.085f,.07f,.07f,.13f,-.003f,12,false) }
    };
    static void Apply(Node n,Layer a){
      n.Name.SetValue(a.Name); n.CommonValues.MaxGeneration.Value.SetValue(a.Count); n.CommonValues.Life.SetMin(a.MinLife); n.CommonValues.Life.SetMax(a.MaxLife); n.CommonValues.GenerationTime.SetCenter(1); n.CommonValues.GenerationTimeOffset.SetCenter(0);
      n.RendererCommonValues.AlphaBlend.SetValue(a.Add?AlphaBlendType.Add:AlphaBlendType.Blend); n.RendererCommonValues.ZWrite.SetValue(false); n.RendererCommonValues.ZTest.SetValue(true); n.RendererCommonValues.FadeOutType.SetValue(RendererCommonValues.FadeOutMethod.WithinLifetime); n.RendererCommonValues.FadeOut.Frame.SetValue(Math.Min(16,a.MinLife/2));
      n.DrawingValues.Type.SetValue(RendererValues.ParamaterType.Sprite); n.DrawingValues.Sprite.Billboard.SetValue(RendererValues.BillboardType.RotatedBillboard);
      var sp=n.DrawingValues.Sprite; sp.Color.SetValue(RendererValues.SpriteParamater.ColorType.Fixed); sp.Color_Fixed_LL.SetValue(a.R,a.G,a.B,a.A/4); sp.Color_Fixed_LR.SetValue(a.R,a.G,a.B,a.A/4); sp.Color_Fixed_UL.SetValue(a.R,a.G,a.B,a.A);sp.Color_Fixed_UR.SetValue(a.R,a.G,a.B,a.A);
      if(a.Add){sp.Position.SetValue(RendererValues.SpriteParamater.PositionType.Fixed);sp.Position_Fixed_UL.X.SetValue(-.12f);sp.Position_Fixed_UR.X.SetValue(.12f);}
      n.LocationValues.Type.SetValue(LocationValues.ParamaterType.PVA); float spawn=a.SpawnRadius>0?a.SpawnRadius:a.Spread; Vec(n.LocationValues.PVA.Location,-spawn,spawn,a.StartHeight,a.StartHeight,-spawn,spawn); Vec(n.LocationValues.PVA.Velocity,-a.Spread,a.Spread,a.RiseMin,a.RiseMax,-a.Spread,a.Spread); Vec(n.LocationValues.PVA.Acceleration,0,0,a.Gravity,a.Gravity,0,0);
      n.ScalingValues.Type.SetValue(ScaleValues.ParamaterType.PVA); Vec(n.ScalingValues.PVA.Scale,a.MinWidth,a.MaxWidth,a.MinHeight,a.MaxHeight,1,1);
      if(a.Name.StartsWith("Nuvem")||a.Name.Contains("cinza")||a.Name.Contains("Vapor")||a.Name.Contains("Fumaca")) Vec(n.ScalingValues.PVA.Velocity,.001f,.004f,.001f,.004f,0,0);
      n.RotationValues.Type.SetValue(RotationValues.ParamaterType.PVA); Vec(n.RotationValues.PVA.Rotation,0,0,0,0,a.Spin==0?0:-180,a.Spin==0?0:180); Vec(n.RotationValues.PVA.Velocity,0,0,0,0,-a.Spin,a.Spin);
    }
    static void Author(string name,string output){
      Core.Initialize();Core.New();var layers=Presets[name];for(int i=0;i<layers.Length;i++)Apply(i==0?Core.Root.Children[0]:Core.Root.AddChild(),layers[i]);Core.SaveAsXmlDocument(Core.Root).Save(output);
    }
    static int Main(string[] args){if(args.Length!=3||!Presets.ContainsKey(args[1]))return 2;var lib=Path.GetFullPath(args[0]);AssemblyLoadContext.Default.Resolving+=(ctx,n)=>{var p=Path.Combine(lib,n.Name+".dll");return File.Exists(p)?ctx.LoadFromAssemblyPath(p):null;};Environment.SetEnvironmentVariable("PATH",lib+Path.PathSeparator+Environment.GetEnvironmentVariable("PATH"));try{Author(args[1],Path.GetFullPath(args[2]));return 0;}catch(Exception e){Console.Error.WriteLine(e);return 1;}}
}