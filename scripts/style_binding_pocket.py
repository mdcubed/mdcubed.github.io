"""Restyle the anhalidine–5-HT₇ trajectory in PyMOL.

Open 5htr_anhalidine_ns_1600_2000ns.pse, then enter:

    run scripts/style_binding_pocket.py
    style_binding_pocket light

Use "style_binding_pocket dark" for the gold ligand. The homepage movies
sample 136 frames from states 2 through 402, rendered at 800 × 600 and 10 fps.
"""
from pymol import cmd


def style_binding_pocket(theme="light"):
    palettes = {
        # Background, helices, side chains, ligand, polar contacts, ligand N/O.
        "light": ("white", "0xC4CBD0", "0x869AB2", "0x245993", "0x4C77AA", "0x5696BA"),
        "dark": ("black", "0xCDC8B8", "0x8B9AAF", "0xDBAD4C", "0x9FB4DC", "0xF1DA9F"),
    }
    bg, ribbon, side_chain, ligand, polar, heteroatom = palettes[theme]
    cmd.frame(2)
    cmd.select("pocket_ribbon", "byres (polymer.protein within 13 of ligand)", state=2)
    cmd.select("pocket_sticks", "key and (sidechain or name CA) and not hydro")
    cmd.hide("everything", "all")
    cmd.show("cartoon", "pocket_ribbon")
    cmd.show("sticks", "pocket_sticks")
    cmd.show("sticks", "ligand and not hydro")
    cmd.show("spheres", "ligand and not hydro")
    cmd.show("dashes", "ligand_polar_conts")
    cmd.hide("labels")

    cmd.set("sphere_scale", 0.225, "ligand")
    cmd.set("stick_radius", 0.19, "ligand")
    cmd.set("stick_radius", 0.09, "pocket_sticks")
    for setting, value in {
        "cartoon_color": -1, "cartoon_highlight_color": -1, "cartoon_fancy_helices": 0,
        "cartoon_loop_radius": 0.16, "cartoon_oval_width": 0.17, "cartoon_oval_length": 0.85,
        "dash_radius": 0.055, "dash_gap": 0.19, "dash_length": 0.14,
        "ambient": 0.53, "direct": 0.32, "reflect": 0.12, "specular": 0.16,
        "shininess": 24, "ray_trace_mode": 0, "ray_shadows": 0, "depth_cue": 0,
        "ray_trace_fog": 0, "orthoscopic": 1, "antialias": 1, "ray_opaque_background": 1,
    }.items():
        cmd.set(setting, value)

    cmd.bg_color(bg)
    cmd.color(ribbon, "polymer")
    cmd.color(side_chain, "pocket_sticks")
    cmd.color(ligand, "ligand")
    cmd.color(heteroatom, "ligand and elem N+O")
    cmd.set("dash_color", polar, "ligand_polar_conts")
    cmd.zoom("ligand", buffer=5.1, state=2)


cmd.extend("style_binding_pocket", style_binding_pocket)
