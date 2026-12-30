extends SceneTree

func _initialize() -> void:
    run.call_deferred()

func run() -> void:
    await process_frame
    var loader = root.get_node_or_null("mm_loader")
    var renderer = root.get_node_or_null("mm_renderer")
    if loader == null or renderer == null:
        printerr("Material Maker autoload unavailable")
        quit(2)
        return
    var args = OS.get_cmdline_user_args()
    if args.size() != 2:
        printerr("Expected input graph and output file")
        quit(2)
        return
    var graph = await loader.load_gen(args[0])
    if graph == null:
        printerr("Graph not loaded")
        quit(3)
        return
    root.add_child(graph)
    var channels = {}
    for key in ["altura", "cor", "aspereza"]:
        var dbg = graph.get_node_or_null("wd_debug_"+key)
        if dbg == null:
            printerr("Debug output missing: "+key)
            quit(4)
            return
        var src = dbg.get_source(0)
        if src == null:
            printerr("Disconnected channel "+key)
            quit(4)
            return
        var sc = src.generator.get_shader_code("UV", src.output_index, MMGenContext.new())
        if not sc.output_values.has("rgba"):
            printerr("No rgba channel "+key)
            quit(4)
            return
        channels[key] = {"uniforms":sc.uniforms_as_strings("const",true),"globals":sc.get_globals_string(sc.defs+sc.code),"defs":sc.defs,"code":sc.code,"output":sc.output_values.rgba}
    var out = FileAccess.open(args[1], FileAccess.WRITE)
    if out == null:
        quit(5)
        return
    out.store_string(JSON.stringify({"generator":"Material Maker bc8ed144", "common":renderer.common_shader, "channels":channels}, "  "))
    out.close()
    print("WD_MM_EXPORT_OK "+args[1])
    graph.queue_free()
    quit(0)
